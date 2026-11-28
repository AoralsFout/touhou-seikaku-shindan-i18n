import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import './build-data.mjs';
import * as content from './i18n/content.mjs';
import { format, messages } from './i18n/messages.mjs';
import { homePage, notFoundPage, sharePage } from './i18n/pages.mjs';
import { buildPreviews } from './i18n/previews.mjs';

const docs = fileURLToPath(new URL('../docs/', import.meta.url));
const require = createRequire(import.meta.url);
const logic = require('../docs/logic.js');
const data = {};
new Function('window', fs.readFileSync(path.join(docs, 'data.js'), 'utf8'))(data);
const chars = data.TOHO_CHARS;

const url = new URL(process.env.TOHO_SITE_URL || 'https://aoralsfout.github.io/touhou-seikaku-shindan-i18n/');
if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
  throw new Error('TOHO_SITE_URL must be an HTTP(S) site address including the Pages project path.');
}
if (!url.pathname.endsWith('/')) url.pathname += '/';
const site = {
  url: url.href,
  analytics: process.env.TOHO_GOATCOUNTER_SITE || '',
  statsPath: process.env.TOHO_STATS_PATH || '',
};
const strictRelease = process.argv.includes('--release');
const languages = [
  { dir: '', lang: 'ja', label: '日本語' },
  { dir: 'zh/', lang: 'zh-Hans', label: '简体中文' },
  { dir: 'en/', lang: 'en', label: 'English' },
];
const rows = (table, pick) => Object.fromEntries(Object.entries(table).map(([key, values]) => [key, pick(values)]));
const vars = { questions: logic.QUESTIONS.length, quick: logic.QUICK_COUNT, count: chars.length };
const staticAssets = ['style.css', 'logic.js', 'data.js', 'app.js', 'share-card.js', 'fonts/975-yuan/975-yuan.css'];
const assetHash = createHash('sha256');
for (const asset of staticAssets) {
  assetHash.update(fs.readFileSync(path.join(docs, asset), 'utf8').replace(/\r\n/g, '\n'));
}
const version = assetHash.digest('hex').slice(0, 12);

for (const [key, translations] of Object.entries(messages)) {
  const tokens = message => [...message.matchAll(/\{(\w+)\}/g)].map(([, token]) => token).sort().join(',');
  const mayBeEmpty = key === 'preview' || key === 'homeUpdate';
  if (translations.length !== languages.length ||
      translations.some(value => typeof value !== 'string' || (!mayBeEmpty && !value.trim()))) {
    throw new Error('Missing interface text: ' + key);
  }
  if (translations.some(value => tokens(value) !== tokens(translations[0]))) {
    throw new Error('Mismatched placeholders: ' + key);
  }
}
const requireKeys = (table, keys, label) => {
  const unknown = Object.keys(table).filter(key => !keys.includes(key));
  if (unknown.length) throw new Error('Unknown ' + label + ': ' + unknown.join(', '));
  const missing = keys.filter(key => !Object.hasOwn(table, key));
  if (missing.length) throw new Error('Missing ' + label + ': ' + missing.join(', '));
};
requireKeys(content.questions, logic.QUESTIONS.map(q => q.id), 'questions');
requireKeys(content.axes, logic.AXES.map(a => a.key), 'axes');
requireKeys(content.types, logic.TYPE_ORDER, 'personality types');
requireKeys(content.groups, Object.keys(logic.GROUPS), 'groups');
if (content.choices.length !== logic.CHOICES.length) throw new Error('Missing answer choice labels.');

const hasText = value => typeof value === 'string' && value.trim() !== '';
const textTuple = length => value => Array.isArray(value) && value.length === length && value.every(hasText);
const profiles = value => Array.isArray(value) && value.length === 4 &&
  hasText(value[0]) && hasText(value[1]) && Array.isArray(value[2]) &&
  value[2].length > 0 && value[2].every(hasText) && hasText(value[3]);
for (const [label, table, valid] of [
  ['question', content.questions, hasText], ['choice', content.choices, hasText],
  ['axis', content.axes, textTuple(2)], ['type', content.types, textTuple(2)],
  ['group', content.groups, textTuple(3)], ['work', content.works, hasText],
  ['profile', content.characters, profiles],
]) {
  for (const [key, values] of Object.entries(table)) {
    if (!Array.isArray(values) || values.length !== 2 || !values.every(valid)) throw new Error('Incomplete ' + label + ': ' + key);
  }
}

const charIds = chars.map(c => c.id);
const workKeys = [...new Set(chars.flatMap(c => c.works))];
for (const [table, keys, label] of [[content.characters, charIds, 'characters'], [content.works, workKeys, 'works']]) {
  if (strictRelease) requireKeys(table, keys, label);
  const unknown = Object.keys(table).filter(key => !keys.includes(key));
  if (unknown.length) throw new Error('Unknown ' + label + ': ' + unknown.join(', '));
}
if (process.exitCode) throw new Error('Character source validation failed.');

const release = charIds.every(id => Object.hasOwn(content.characters, id)) &&
  workKeys.every(key => Object.hasOwn(content.works, key));
const options = { vars, version, languages, release, site };
for (const [index, language] of languages.entries()) {
  const pick = values => values[index - 1];
  const locale = {
    ...language,
    site,
    assetRoot: language.dir ? '../' : './',
    messages: rows(messages, values => values[index]),
    ...(index ? {
      questions: rows(content.questions, pick),
      choices: content.choices.map(pick),
      axes: rows(content.axes, values => {
        const [posLabel, negLabel] = pick(values);
        return { posLabel, negLabel };
      }),
      types: rows(content.types, values => {
        const [name, blurb] = pick(values);
        return { name, blurb };
      }),
      groups: rows(content.groups, values => {
        const [name, note, short] = pick(values);
        return { name, note, short };
      }),
      works: rows(content.works, pick),
      characters: rows(content.characters, values => {
        const [name, tagline, traits, desc] = pick(values);
        return { name, catch: tagline, traits, desc };
      }),
    } : {}),
  };
  if (release) locale.messages.preview = '';
  const localeJs = 'window.TOHO_LOCALE = ' + JSON.stringify(locale, null, 2) + ';\n';
  const localeVersion = createHash('sha256').update(localeJs).digest('hex').slice(0, 12);
  const dir = path.join(docs, locale.dir);
  fs.mkdirSync(path.join(dir, 's'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'locale.js'), localeJs);
  fs.writeFileSync(path.join(dir, 'index.html'), homePage(locale, { ...options, localeVersion }));
  for (const character of chars) {
    const name = locale.characters?.[character.id]?.name || character.name;
    const tagline = locale.characters?.[character.id]?.catch || (index ? '' : character.catch);
    const typeName = locale.types?.[character.mbti]?.name || logic.TYPES[character.mbti].name;
    for (const quick of [false, true]) {
      const file = character.id + (quick ? '-q' : '') + '.html';
      const page = sharePage(locale, options, { id: character.id, file, name, tagline, type: character.mbti, typeName, quick });
      fs.writeFileSync(path.join(dir, 's', file), page);
    }
  }
}

const jp = rows(messages, values => values[0]);
fs.writeFileSync(path.join(docs, '404.html'), notFoundPage(site, languages, messages));
const visibleLanguages = release ? languages : languages.slice(0, 1);
fs.writeFileSync(path.join(docs, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  visibleLanguages.map(({ dir }) => '  <url><loc>' + new URL(dir, url).href.replaceAll('&', '&amp;') + '</loc><changefreq>weekly</changefreq></url>\n').join('') +
  '</urlset>\n');
fs.writeFileSync(path.join(docs, 'robots.txt'), 'User-agent: *\nAllow: /\nSitemap: ' + new URL('sitemap.xml', url).href + '\n');

const colors = {
  NT: { main: '#5a48b5', soft: '#ebe7fa' },
  NF: { main: '#c22f6c', soft: '#fbe3ec' },
  SJ: { main: '#2c6aa6', soft: '#e1eef9' },
  SP: { main: '#b96a0c', soft: '#fbecd2' },
};
// Keep the existing Japanese art tool usable with the fork's configured URL.
const labels = {
  title: jp.site,
  pre: jp.yourMatch,
  siteEyebrow: '二次創作ファン診断',
  siteMeta: vars.questions + '問 × 16タイプ × ' + vars.count + 'キャラ',
  siteTitle: jp.site,
  siteSub: jp.homeTitle,
  credit: jp.artCredit,
  credit2: '制作: @nishikawa_huton',
  stampTitle: jp.quickStamp,
  stampSub: format(jp.quickStampNote, vars),
};
const ogChars = chars.map(({ id, name, mbti, catch: tagline, traits, desc }) => {
  const type = logic.TYPES[mbti];
  return { id, name, mbti, typeName: type.name, catch: tagline, traits, desc, typeBlurb: type.blurb, color: colors[type.group].main, soft: colors[type.group].soft };
});
fs.writeFileSync(path.join(docs, 'img/og/og-data.json'), JSON.stringify({ site: site.url, labels, chars: ogChars }, null, 2) + '\n');
await buildPreviews(docs, ogChars);
console.log('Generated ' + languages.length + ' language entries, ' + (languages.length * chars.length * 2) +
  ' share pages and ' + (chars.length + 1) + ' neutral preview images.');
console.log('Localized ' + Object.keys(content.characters).length + '/' + chars.length + ' profiles and ' +
  Object.keys(content.works).length + '/' + workKeys.length + ' works per translated language.');
