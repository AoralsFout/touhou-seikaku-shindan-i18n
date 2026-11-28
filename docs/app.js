// 東方キャラ性格診断 — 画面まわり
(function () {
  'use strict';
  const L = window.TohoLogic;
  const locale = window.TOHO_LOCALE;
  const lang = locale.lang;
  const asset = file => locale.assetRoot + file;
  const msg = (key, args = {}) => locale.messages[key].replace(/\{(\w+)\}/g, (_, name) => String(args[name] ?? ''));
  const t = (key, args) => esc(msg(key, args));
  const vars = { questions: L.QUESTIONS.length, quick: L.QUICK_COUNT, count: window.TOHO_CHARS.length };
  const AXES = L.AXES.map(a => ({ ...a, ...locale.axes?.[a.key] }));
  const TYPES = Object.fromEntries(L.TYPE_ORDER.map(key => [key, { ...L.TYPES[key], ...locale.types?.[key] }]));
  const GROUPS = Object.fromEntries(Object.entries(L.GROUPS).map(([key, group]) => [
    key, { ...group, short: group.name.replace(/の者たち$/, ''), ...locale.groups?.[key] },
  ]));
  const CHARS = window.TOHO_CHARS.map(c => {
    const translation = locale.characters?.[c.id];
    return {
      ...c, ...translation, originalName: c.name, profileLang: translation ? lang : 'ja',
      ruby: translation ? null : c.ruby, kana: translation ? '' : c.kana,
    };
  });
  const BY_ID = new Map(CHARS.map(c => [c.id, c]));
  const app = document.getElementById('app');
  const dialog = document.getElementById('detail');
  const toastEl = document.getElementById('toast');
  // 共有用の絶対 URL(ローカルで開いたときも公開サイトの URL を共有する)
  const SITE = new URL(locale.dir, locale.site.url).href;
  const languageLinks = Array.from(document.querySelectorAll('.top .languages a'));
  const withLanguage = (dir, hash) => asset(dir + (location.protocol === 'file:' ? 'index.html' : '')) + hash;

  // ---------- 解析(GoatCounter) ----------
  // Load analytics only when the publishing configuration opts in.
  // ページ送り(ハッシュの変化)とイベント(結果キャラ・モード・シェア・外部リンク)を数える。
  const GC_SITE = location.protocol === 'file:' ? '' : locale.site.analytics;
  if (GC_SITE) {
    window.goatcounter = { no_onload: true, no_events: true };
    const sc = document.createElement('script');
    sc.async = true;
    sc.src = 'https://gc.zgo.at/count.js';
    sc.dataset.goatcounter = `https://${GC_SITE}.goatcounter.com/count`;
    document.head.appendChild(sc);
  }
  function track(path, title, event) {
    if (!GC_SITE) return;
    const gc = window.goatcounter;
    if (!gc || typeof gc.count !== 'function') { setTimeout(() => track(path, title, event), 800); return; }
    try { gc.count({ path, title: title || document.title, event: !!event }); } catch (e) { /* 計測できなくても診断は続く */ }
  }
  // ハッシュ → 計測用のパス(/, /quiz, /quiz-quick, /result, /result-quick, /zukan, /c/<id>)
  const pageOf = h => {
    if (!h || h === '#/') return '/';
    const p = h.replace(/^#\//, '');
    return '/' + (p.startsWith('c/') ? p : p.split('/')[0]);
  };

  // 診断モード。full = 36問、quick = ドパガキモード(5問)
  const MODES = {
    full: { key: 'toho-seikaku-answers-v1', count: L.QUESTIONS.length, quiz: '#/quiz', result: '#/result' },
    quick: { key: 'toho-seikaku-quick-v1', count: L.QUICK_COUNT, quiz: '#/quiz-quick', result: '#/result-quick' },
  };
  let mode = 'full';
  let answers = new Array(L.QUESTIONS.length).fill(null);
  let seed = 0;
  let qIndex = 0;
  // 最後の質問に答えた直後だけ、結果の前に「あなたのキャラクターは……？」の演出を入れる
  let pendingReveal = false;
  const M = () => MODES[mode];
  // いま出す設問。ドパガキモードは seed から選んだ5問(seed が同じなら同じ5問)
  const qsOf = () => (mode === 'quick' ? L.quickPick(seed).map(i => L.QUESTIONS[i]) : L.QUESTIONS);

  // ---------- 小物 ----------
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const portrait = c => `<img class="portrait" src="${asset('img/chars/' + c.id + '.webp')}" alt="" width="200" height="250" loading="lazy">`;
  const profileLang = c => c.profileLang === lang ? '' : ` lang="${c.profileLang}"`;
  const charName = c => `<span${profileLang(c)}>${esc(c.name)}</span>`;
  const charCatch = c => `<p class="catch"${profileLang(c)}>${esc(c.catch)}</p>`;
  const charDesc = c => `<p class="desc"${profileLang(c)}>${esc(c.desc)}</p>`;
  const mainTraits = c => c.traits.map(x => `<span class="tag strong"${profileLang(c)}>${esc(x)}</span>`).join('');
  const newSeed = () => Math.floor(Math.random() * 0x7fffffff);
  // {漢字|よみ} → <ruby>漢字<rt>よみ</rt></ruby>(エスケープ済みの文字列に対して行う)
  const ruby = s => esc(s).replace(/\{([^|{}]+)\|([^}]+)\}/g, '<ruby>$1<rp>(</rp><rt>$2</rt><rp>)</rp></ruby>');
  // キャラ名(読みがあればふりがな付き)
  // 姓・名ごとに読みを乗せる(c.ruby = [[文字, 読み|null], ...])。区切りがなければ全体に1つ
  const nameRuby = c => {
    if (c.ruby) return `<span${profileLang(c)}>${c.ruby.map(([s, r]) => (r ? `<ruby>${esc(s)}<rp>(</rp><rt>${esc(r)}</rt><rp>)</rp></ruby>` : esc(s))).join('')}</span>`;
    return c.kana ? `<ruby${profileLang(c)}>${esc(c.name)}<rp>(</rp><rt>${esc(c.kana)}</rt><rp>)</rp></ruby>` : charName(c);
  };
  // 主な登場原作
  const WORK_URLS = window.TOHO_WORK_URLS || {};
  const workChip = key => {
    const translation = locale.works?.[key];
    const label = `<span${!translation && lang !== 'ja' ? ' lang="ja"' : ''}>${esc(translation || key)}</span>`;
    const url = WORK_URLS[key];
    return url
      ? `<a class="work link" data-work="${esc(key)}" href="${esc(url)}" target="_blank" rel="noopener" title="${t('saleLink')}">${label}</a>`
      : `<span class="work">${label}</span>`;
  };
  const worksLine = c => (c.works && c.works.length
    ? `<p class="works"><span class="works-label">${t('works')}</span>${c.works.map(workChip).join('')}</p>`
    : '');

  const sessionAnswers = new Map();
  function save() {
    const state = { a: answers, seed, index: qIndex };
    try {
      localStorage.setItem(M().key, JSON.stringify(state));
      sessionAnswers.delete(mode);
    } catch {
      sessionAnswers.set(mode, state);
    }
  }
  // 保存した回答。古い形式(配列だけ)も読める
  function load(m = mode) {
    if (sessionAnswers.has(m)) return sessionAnswers.get(m);
    try {
      const raw = JSON.parse(localStorage.getItem(MODES[m].key) || 'null');
      const a = Array.isArray(raw) ? raw : raw && raw.a;
      if (Array.isArray(a) && a.length === MODES[m].count) {
        const index = Number.isInteger(raw.index) && raw.index >= 0 && raw.index < a.length ? raw.index : null;
        return { a, seed: raw.seed || 0, index };
      }
    } catch (e) { /* 無視 */ }
    return null;
  }
  const isComplete = a => a.every(v => typeof v === 'number');
  const firstUnanswered = a => Math.max(0, a.findIndex(v => typeof v !== 'number'));
  function restoreQuiz() {
    const saved = load();
    answers = saved?.a || new Array(M().count).fill(null);
    seed = saved?.seed ?? newSeed();
    qIndex = saved?.index ?? firstUnanswered(answers);
  }

  let toastTimer = 0;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  // 軸バー。user / chara は -1〜+1(どちらか片方だけでもよい)
  // サイコロの印(3の目)。ドパガキモードでサイコロで決めた軸の「あなた」の位置に使う
  const DICE_SVG = '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="6" cy="6" r="1.9"/><circle cx="10" cy="10" r="1.9"/><circle cx="14" cy="14" r="1.9"/></svg>';
  // dice: ドパガキモードでサイコロで決めた軸の番号。その軸は「あなた」の印をサイコロにする
  function axisRows(user, chara, dice = []) {
    const pct = v => (50 + v * 50).toFixed(1) + '%';
    return AXES.map((a, i) => {
      const details = [];
      if (user) details.push(msg('axisUser', { value: Math.round(user[i] * 100) }) + (dice.includes(i) ? msg('diceMarker') : ''));
      if (chara) details.push(msg('axisCharacter', { value: Math.round(chara[i] * 100) }));
      const label = msg('axisRange', { left: a.negLabel, right: a.posLabel }) + details.join(msg('axisJoin'));
      return `
      <div class="axis${a.main ? '' : ' axis-sub'}">
        <span class="axis-label neg${(user ? user[i] : chara[i]) < 0 ? ' on' : ''}">${a.neg ? `<b>${a.neg}</b> ` : ''}${a.negLabel}</span>
        <span class="axis-track" role="img" aria-label="${esc(label)}">
          <span class="axis-mid"></span>
          ${chara ? `<span class="axis-dot chara" style="left:${pct(chara[i])}"></span>` : ''}
          ${user ? (dice.includes(i)
            ? `<span class="axis-dot user dice" style="left:${pct(user[i])}">${DICE_SVG}</span>`
            : `<span class="axis-dot user" style="left:${pct(user[i])}"></span>`) : ''}
        </span>
        <span class="axis-label pos${(user ? user[i] : chara[i]) > 0 ? ' on' : ''}">${a.posLabel}${a.pos ? ` <b>${a.pos}</b>` : ''}</span>
      </div>`;
    }).join('');
  }

  // サブ軸の向きを「泰然・策士・…」の文字列で
  function subList(vec) {
    return AXES.slice(4).map((a, k) => { const v = vec[4 + k]; return v === 0 ? '' : (v > 0 ? a.posLabel : a.negLabel); }).filter(Boolean);
  }
  // サブタイプの札。主属性より一段控えめな、線だけの札
  const subTags = vec => subList(vec).map(x => `<span class="tag sub">${esc(x)}</span>`).join('');
  // キャラの属性の列(共有ページ・詳細)。主属性のあとにサブタイプを並べる
  function traitTags(c) {
    const subs = subTags(c.v);
    return `<div class="tags">${mainTraits(c)}${subs
      ? `<span class="tags-sub"><span class="tags-sub-label">${t('subtype')}</span>${subs}</span>` : ''}</div>`;
  }

  function typeBadge(mbti, big) {
    const type = TYPES[mbti];
    return `<span class="type-badge g-${type.group}${big ? ' big' : ''}"><b>${mbti}</b><span>${esc(type.name)}</span></span>`;
  }

  function charTile(c, extra = '') {
    return `<button type="button" class="tile" data-char="${c.id}">
      ${portrait(c)}
      <span class="tile-name"${profileLang(c)}>${esc(c.name)}</span>${extra}
    </button>`;
  }

  // ---------- Optional result statistics from the configured fork dataset ----------
  let STATS = null;
  const statsReady = !GC_SITE || !locale.site.statsPath ? Promise.resolve(null) : fetch(asset(`${locale.site.statsPath}?t=${Math.floor(Date.now() / 3600000)}`))
    .then(r => (r.ok ? r.json() : null))
    .then(s => { STATS = s && s.total > 0 ? s : null; return STATS; })
    .catch(() => null);
  const pickRate = id => (STATS ? ((STATS.chars[id] || 0) / STATS.total) * 100 : null);
  const fmtPct = p => (p >= 10 ? p.toFixed(0) : p >= 1 ? p.toFixed(1) : p > 0 ? p.toFixed(2) : '0');
  const statsDate = () => (STATS ? STATS.updated.replace(/^\d{4}-(\d{2})-(\d{2})$/, (_, m, d) => `${+m}/${+d}`) : '');
  const pickBadge = id => { const p = pickRate(id); return p === null ? '' : `<span class="tile-pct" title="${t('statsBadge')}">${fmtPct(p)}%</span>`; };
  function pickLine(id) {
    const p = pickRate(id);
    if (p === null) return '';
    const counts = { hits: (STATS.chars[id] || 0).toLocaleString(lang), total: STATS.total.toLocaleString(lang), date: statsDate() };
    return `<p class="stat">${t('statsDetail')} <b>${fmtPct(p)}%</b> <small>(${t('statsTotal', counts)})</small></p>`;
  }
  // 図鑑を描いたあとに stats が届いたら、タイルに割合を足す
  function fillPickRates() {
    if (!STATS) return;
    app.querySelectorAll('.tile[data-char]').forEach(tile => {
      if (tile.querySelector('.tile-pct')) return;
      tile.insertAdjacentHTML('beforeend', pickBadge(tile.dataset.char));
    });
    const note = app.querySelector('#zukan-stats-note');
    if (note) note.textContent = ' ' + msg('statsNote', { total: STATS.total.toLocaleString(lang), date: statsDate() });
  }

  // スペルカード風のタイプ名。グループ名(知略の者たち → 知略)を冠にして 知略「型破りの仕掛け人」
  function spellName(mbti) {
    const type = TYPES[mbti];
    return t('spell', { group: GROUPS[type.group].short, name: type.name });
  }
  const typeLabel = type => t('typeLabel', { type, name: TYPES[type].name });
  // 一致度を10発の弾で。満タン=100%
  function matchBullets(sim, quick, spreadN = 1) {
    const full = Math.floor(sim / 10);
    const half = sim % 10 >= 5 ? 1 : 0;
    const dots = Array.from({ length: 10 }, (_, i) => `<i class="${i < full ? 'on' : (i === full && half ? 'half' : '')}"></i>`).join('');
    return `<p class="match" aria-label="${t('likeness', { percent: sim })}"><span class="bullets" aria-hidden="true">${dots}</span><b>${sim}%</b><span>${t(quick ? 'quickMatchLabel' : 'matchLabel')}</span>${spreadN > 1 ? `<small class="spread">${t('spread', { count: spreadN })}</small>` : ""}</p>`;
  }

  // 折りたたみ(見出しボタン + 開閉アニメーションする中身)
  function accordion(id, title, sub, body, cls = '', open = false) {
    return `
      <section class="acc ${cls}">
        <button type="button" class="acc-head${open ? ' is-open' : ''}" data-toggle="${id}" aria-expanded="${open}" aria-controls="${id}"><span class="acc-title">${esc(title)}<span class="acc-arrow" aria-hidden="true">▾</span></span><span class="acc-sub">${esc(sub)}</span></button>
        <div class="collapse${open ? ' open' : ''}" id="${id}"><div class="collapse-inner acc-body">${body}</div></div>
      </section>`;
  }
  function toggleCollapse(btn) {
    const box = document.getElementById(btn.dataset.toggle);
    if (!box) return;
    const open = !box.classList.contains('open');
    box.classList.toggle('open', open);
    btn.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', String(open));
  }

  // ---------- 結果発表の演出 ----------
  // 暗い画面でスポットライトが回るなか、黒いかたまりがむにょむにょ動いて、だんだん結果のキャラの形に
  // 固まっていき、最後に照らし出される。SVG の feTurbulence + feDisplacementMap で絵をゆがめ、
  // ゆがみの強さを 16fps のコマ送りで弱めていく。
  const REVEAL_FPS = 16;
  function morphFrame(turb, disp, frame, p) {
    // p: 0(かたまり) → 1(本人の形)。種を毎コマ変えてむにょむにょさせる
    const ease = (1 - p) ** 1.6;
    disp.setAttribute('scale', String(Math.round(150 * ease + 8 * (1 - p))));
    turb.setAttribute('seed', String(frame));
    turb.setAttribute('baseFrequency', (0.006 + 0.016 * (1 - p)).toFixed(4) + ' ' + (0.010 + 0.018 * (1 - p)).toFixed(4));
  }
  function playReveal(c) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) return;
    const el = document.createElement('div');
    el.className = 'reveal';
    el.innerHTML = `
      <svg class="reveal-defs" width="0" height="0" aria-hidden="true">
        <filter id="munyo" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB">
          <feTurbulence type="fractalNoise" baseFrequency="0.02 0.03" numOctaves="2" seed="1" result="n"/>
          <feDisplacementMap in="SourceGraphic" in2="n" scale="150" xChannelSelector="R" yChannelSelector="G"/>
        </filter>
      </svg>
      <div class="spot a"></div><div class="spot b"></div>
      <div class="reveal-stage">
        <img class="reveal-img morph" src="${asset('img/chars/' + c.id + '.webp')}" alt="" width="200" height="250">
        <p class="reveal-text">${t('reveal')}<span class="dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p>
        <p class="reveal-name"${profileLang(c)}></p>
      </div>
      <button type="button" class="reveal-skip">${t('skip')}</button>`;
    document.body.appendChild(el);
    document.body.classList.add('no-scroll');
    const turb = el.querySelector('feTurbulence');
    const disp = el.querySelector('feDisplacementMap');
    const timers = [];
    let raf = 0, done = false;
    const finish = () => {
      if (done) return; done = true;
      timers.forEach(clearTimeout);
      clearInterval(raf);
      el.classList.add('out');
      document.body.classList.remove('no-scroll');
      setTimeout(() => el.remove(), 450);
    };
    // 0〜2.4秒: むにょむにょ → 本人の形へ(16fps)
    const MORPH_MS = 2400;
    const t0 = performance.now();
    let frame = 0;
    morphFrame(turb, disp, frame, 0);
    raf = setInterval(() => {
      frame += 1;
      const p = Math.min(1, (performance.now() - t0) / MORPH_MS);
      morphFrame(turb, disp, frame, p);
      if (p >= 1) { clearInterval(raf); el.classList.add('lock'); el.querySelector('.reveal-img').classList.remove('morph'); }
    }, 1000 / REVEAL_FPS);
    // 3.0秒: 照らし出す → 4.6秒: 閉じる
    timers.push(setTimeout(() => {
      el.classList.add('shine');
      el.querySelector('.reveal-name').textContent = c.name;
      el.querySelector('.reveal-text').textContent = msg('reveal');
    }, 3000));
    timers.push(setTimeout(finish, 4600));
    el.querySelector('.reveal-skip').addEventListener('click', finish);
  }

  // キャラのカード(結果・共有ページ・詳細で共通)
  function charHead(c, mbti, extra = '', big = false) {
    return `
      <div class="result-head">
        <img class="card-img" src="${asset('img/chars/' + c.id + '.webp')}" alt="${t('portrait', { name: c.name })}" width="200" height="250">
        <div class="result-main">
          ${typeBadge(mbti, big)}
          ${extra}
        </div>
      </div>`;
  }

  // 東方我楽多叢誌「週刊東方キャラクター」へのボタン。記事がないキャラは連載の一覧へ
  const GARAKUTA_INDEX = 'https://touhougarakuta.com/index_interview/weekly_tohochara/';
  function garakutaLink(c) {
    const has = !!c.g;
    return `
      <a class="btn garakuta" data-character="${c.id}" href="${has ? esc(c.g) : GARAKUTA_INDEX}" hreflang="ja" target="_blank" rel="noopener">
        <span class="garakuta-eyebrow">${t('fanWorks')}</span>
        <span class="garakuta-title">${has ? t('fanEntry', { name: c.name }) : t('garakutaSeries')}</span>
      </a>`;
  }

  // ---------- 共有 ----------
  const isQuickShare = () => app.dataset.shareQuick === '1';
  const shareUrl = id => new URL('s/' + id + (isQuickShare() ? '-q' : '') + '.html', SITE).href;
  const sharePreview = id => asset('img/og/preview/' + id + '.jpg');
  function shareText(c, type, percent, quick) {
    const detail = msg('postDetail', { percent, catch: c.catch, type, typeName: TYPES[type].name });
    return {
      head: msg('postHead', { name: c.name }),
      detail: quick ? detail + '\n' + msg('quickStampNote', vars) : detail,
    };
  }
  const postText = (text, id) => [text.head, shareUrl(id), '', text.detail, msg('hashtag')].join('\n');
  const shareSheetText = text => [text.head, text.detail, msg('hashtag')].join('\n');
  const shareKind = () => app.dataset.shareKind || '';
  const shareFileName = ({ id, kind, quick }) => ['toho-' + id + kind, lang, quick ? 'quick' : ''].filter(Boolean).join('-') + '.jpg';

  function sharePanel(c, text) {
    const x = 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(postText(text, c.id));
    const bsky = 'https://bsky.app/intent/compose?text=' + encodeURIComponent(postText(text, c.id));
    const line = 'https://line.me/R/share?text=' + encodeURIComponent([text.head, shareUrl(c.id), '', text.detail].join('\n'));
    return `
      <button type="button" class="btn primary share-toggle" data-toggle="share-body" aria-expanded="false" aria-controls="share-body">${t('share')} <span class="dd-arrow" aria-hidden="true">▾</span></button>
      <div class="collapse share" id="share-body">
        <div class="collapse-inner share-body">
          <div class="share-kind" role="group" aria-label="${t('imageKind')}">
            <button type="button" class="kind selected" data-kind="" aria-pressed="true">${t('simpleImage')}</button>
            <button type="button" class="kind" data-kind="-full" aria-pressed="false">${t('detailedImage')}</button>
          </div>
          <div class="share-row">
            <a class="btn primary" data-sns="x" href="${x}" target="_blank" rel="noopener">${t('postX')}</a>
            <a class="btn bsky" data-sns="bluesky" href="${bsky}" target="_blank" rel="noopener">${t('postBluesky')}</a>
            <a class="btn line" data-sns="line" href="${line}" target="_blank" rel="noopener">${t('postLine')}</a>
            ${navigator.canShare && navigator.share ? `<button type="button" class="btn" data-act="share-image" disabled>${t('shareImage')}</button>` : ''}
            <a class="btn" id="share-dl" aria-disabled="true" download>${t('saveImage')}</a>
            <button type="button" class="btn" data-act="copy-link">${t('copyLink')}</button>
            <button type="button" class="btn ghost" data-act="copy">${t('copyText')}</button>
          </div>
          <img class="share-preview" id="share-preview" src="${sharePreview(c.id)}" alt="${t('imageAlt')}" loading="lazy">
          <p class="note">${t('shareNote')}</p>
          <p class="note" id="share-fallback" role="status" hidden>${t('imageFallback')}</p>
        </div>
      </div>`;
  }

  let shareCard = null;
  function clearShareCard() {
    if (shareCard?.url) URL.revokeObjectURL(shareCard.url);
    shareCard = null;
  }
  async function refreshShareImage() {
    const { shareId: id } = app.dataset;
    const kind = shareKind();
    const quick = isQuickShare();
    const img = document.getElementById('share-preview');
    const dl = document.getElementById('share-dl');
    const status = document.getElementById('share-fallback');
    const nativeShare = app.querySelector('[data-act="share-image"]');
    if (!img || (shareCard?.id === id && shareCard.kind === kind && shareCard.quick === quick)) return;
    clearShareCard();
    const card = { id, kind, quick };
    shareCard = card;
    img.src = sharePreview(id);
    dl.removeAttribute('href');
    dl.setAttribute('aria-disabled', 'true');
    if (nativeShare) nativeShare.disabled = true;
    status.hidden = true;
    const character = BY_ID.get(id);
    const type = TYPES[character.mbti];
    try {
      const blob = await window.TohoShareCard.render({
        character, group: type.group, language: lang, assetRoot: locale.assetRoot, detailed: kind === '-full', quick,
        labels: {
          site: msg('site'), match: msg('yourMatch'), type: msg('typeLabel', { type: character.mbti, name: type.name }),
          blurb: type.blurb, quickTitle: msg('quickStamp'), quickNote: msg('quickStampNote', vars), credit: msg('artCredit'),
          url: SITE.replace(/^https?:\/\//, ''),
        },
      });
      if (shareCard !== card) return;
      card.blob = blob;
      card.url = URL.createObjectURL(blob);
      img.src = dl.href = card.url;
      dl.download = shareFileName(card);
      if (nativeShare) nativeShare.disabled = false;
    } catch {
      if (shareCard !== card) return;
      dl.href = sharePreview(id);
      dl.download = 'toho-' + id + '-preview.jpg';
      status.hidden = false;
    }
    dl.removeAttribute('aria-disabled');
  }
  function setShareKind(kind) {
    app.dataset.shareKind = kind;
    app.querySelectorAll('.share-kind .kind').forEach(button => {
      const selected = button.dataset.kind === kind;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    refreshShareImage();
  }
  async function shareImage() {
    if (!shareCard?.blob) return;
    const text = JSON.parse(app.dataset.copy);
    const file = new File([shareCard.blob], shareFileName(shareCard), { type: 'image/jpeg' });
    const payload = { text: shareSheetText(text), url: shareUrl(shareCard.id) };
    if (navigator.canShare({ files: [file] })) payload.files = [file];
    try { await navigator.share(payload); }
    catch (error) { if (error.name !== 'AbortError') toast(msg('shareError')); }
  }
  async function copy(text, okMsg) {
    try {
      await navigator.clipboard.writeText(text);
      toast(okMsg);
    } catch { toast(msg('copyError')); }
  }

  // ---------- トップ ----------
  function viewHome() {
    const saved = load('full');
    const hasResult = saved && isComplete(saved.a);
    const inProgress = saved && !hasResult && saved.a.some(v => typeof v === 'number');
    const quickSaved = load('quick');
    const hasQuick = quickSaved && isComplete(quickSaved.a);
    const sample = msg('preview') ? Object.keys(locale.characters).slice(0, 18).map(id => BY_ID.get(id)) : [];
    const picks = sample.concat(CHARS.filter(c => !sample.includes(c)).sort(() => Math.random() - 0.5)).slice(0, 18);
    app.innerHTML = `
      <section class="hero">
        <h1>${t('homeTitle')}</h1>
        <p class="lede">${t('homeIntro', vars)}</p>
        ${msg('homeUpdate') ? `<p class="note update">${t('homeUpdate')}</p>` : ''}
        <div class="cta">
          <button type="button" class="btn primary" data-act="start">${t(inProgress ? 'restart' : 'start')}</button>
          ${inProgress ? `<button type="button" class="btn" data-act="resume">${t('resume')}</button>` : ''}
          ${hasResult ? `<a class="btn" href="#/result">${t('previousResult')}</a>` : ''}
          <a class="btn ghost" href="#/zukan">${t('rosterLink')}</a>
        </div>
        <p class="hint">${t('homeHint')}</p>
        <div class="dopa">
          <div class="dopa-text">
            <b>${t('quickMode')}</b>
            <span>${t('quickIntro', vars)}</span>
          </div>
          <div class="cta">
            <button type="button" class="btn dopa-btn" data-act="start-quick">${t('startQuick', vars)}</button>
            ${hasQuick ? `<a class="btn ghost" href="#/result-quick">${t('previousQuick')}</a>` : ''}
          </div>
        </div>
      </section>
      <div class="wall">${picks.map(c => `<button type="button" class="wall-item" data-char="${c.id}" aria-label="${esc(c.name)}">${portrait(c)}</button>`).join('')}</div>
      <section class="how">
        <h2>${t('how')}</h2>
        <ol class="steps">
          <li><b>${t('basicHeading')}</b>${t('basicBody')}</li>
          <li><b>${t('subHeading')}</b>${t('subBody')}</li>
          <li><b>${t('bestHeading')}</b>${t('bestBody')}</li>
        </ol>
      </section>`;
  }

  // ---------- 設問 ----------
  function startQuiz(fresh, m = 'full') {
    mode = m;
    if (fresh) { answers = new Array(M().count).fill(null); seed = newSeed(); qIndex = 0; save(); }
    else restoreQuiz();
    if (location.hash !== M().quiz) location.hash = M().quiz; else viewQuiz();
  }

  function viewQuiz() {
    const qs = qsOf();
    const total = qs.length;
    if (answers.length !== total) { answers = new Array(total).fill(null); qIndex = 0; }
    const q = qs[qIndex];
    const questionText = locale.questions?.[q.id];
    const done = answers.filter(v => typeof v === 'number').length;
    const quick = mode === 'quick';
    app.innerHTML = `
      <section class="quiz">
        ${quick ? `<p class="dopa-banner"><b>${t('quickMode')}</b>${t('quickQuiz', vars)}</p>` : ''}
        <div class="progress">
          <span class="progress-num">Q <b>${qIndex + 1}</b> / ${total}</span>
          <span class="progress-bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-label="${t('answered')}"><span style="width:${(done / total * 100).toFixed(1)}%"></span></span>
        </div>
        <h1 class="question" id="q-text" lang="${questionText ? lang : 'ja'}">${questionText ? esc(questionText) : ruby(q.text)}</h1>
        <div class="choices" role="radiogroup" aria-labelledby="q-text">
          ${L.CHOICES.map((c, i) => `
            <button type="button" class="choice${answers[qIndex] === c.value ? ' selected' : ''}" role="radio" aria-checked="${answers[qIndex] === c.value}" data-value="${c.value}">
              <span class="choice-key" aria-hidden="true">${i + 1}</span>${esc(locale.choices?.[i] || c.label)}
            </button>`).join('')}
        </div>
        <div class="quiz-nav">
          <button type="button" class="btn ghost" data-act="prev" ${qIndex === 0 ? 'disabled' : ''}>${t('prevQuestion')}</button>
          ${typeof answers[qIndex] === 'number' && qIndex < total - 1 ? `<button type="button" class="btn ghost" data-act="next">${t('nextQuestion')}</button>` : ''}
          ${isComplete(answers) ? `<a class="btn primary" href="${M().result}">${t('viewResult')}</a>` : ''}
        </div>
      </section>`;
  }

  function moveQuestion(index) {
    qIndex = index;
    save();
    viewQuiz();
  }
  function answer(value) {
    answers[qIndex] = value;
    if (qIndex < M().count - 1) {
      moveQuestion(qIndex + 1);
    } else if (isComplete(answers)) {
      save();
      pendingReveal = true;
      location.hash = M().result;
    } else {
      moveQuestion(firstUnanswered(answers));
    }
  }

  // ---------- 結果 ----------
  function viewResult(m, trackVisit) {
    mode = m;
    const saved = load();
    if (!saved || !isComplete(saved.a)) { location.hash = '#/'; return; }
    answers = saved.a; seed = saved.seed;
    const quick = mode === 'quick';
    let user, dice = [];
    if (quick) { const qs = L.quickScore(answers, seed); user = qs.vec; dice = qs.dice; }
    else user = L.score(answers);
    const r = L.spread(L.match(user, CHARS), user);
    const c = r.best;
    const type = TYPES[r.type];
    const sim = L.similarity(r.d);
    const mates = r.sameType.slice(0, 4);
    const near = r.others.slice(0, 4);
    const good = L.compat(user, CHARS, c.id).slice(0, 4);
    const text = shareText(c, r.type, sim, quick);
    app.dataset.shareQuick = quick ? '1' : '';
    if (trackVisit) {
      track(`result-char/${c.id}`, c.originalName, true);
      track(`result-type/${r.type}`, r.type, true);
      track(`mode/${quick ? 'quick' : 'full'}`, quick ? msg('quickMode') : msg('site'), true);
    }
    const diceLabels = dice.map(i => `${AXES[i].negLabel}/${AXES[i].posLabel}`);
    app.innerHTML = `
      ${quick ? `<p class="dopa-banner"><b>${t('quickStamp')}</b>${t('quickStampNote', vars)}${diceLabels.length ? `<small>${t('diceAxis')}: ${esc(diceLabels.join(msg('tagSeparator')))}</small>` : ''}</p>` : ''}
      <section class="result spell-card g-${type.group}" data-type="${r.type}">
        <p class="spell">${spellName(r.type)}<small>${r.type}</small></p>
        <div class="result-head">
          <img class="card-img" src="${asset('img/chars/' + c.id + '.webp')}" alt="${t('portrait', { name: c.name })}" width="200" height="250">
          <div class="result-main">
            <p class="result-pre">${t('yourMatch')}</p>
            <h1>${nameRuby(c)}</h1>
            ${charCatch(c)}
            ${matchBullets(sim, quick, r.spread)}
          </div>
        </div>
        <div class="tags">${mainTraits(c)}</div>
        ${charDesc(c)}
        <div class="hero-actions">
          ${sharePanel(c, text)}
        </div>
        ${accordion('acc-more', msg('learnMore'), msg('learnMoreHint'), `
          ${worksLine(c)}
          <p class="type-blurb"><b>${typeLabel(r.type)}</b> ${esc(type.blurb)}</p>
          <p class="more"><a href="${esc(c.url)}" hreflang="ja" target="_blank" rel="noopener">${t('pixivRead', { name: c.name })}</a></p>
          ${garakutaLink(c)}`, '', true)}
      </section>

      <section class="panel plain">
        <h2>${t('userAxes')}</h2>
        <p class="legend"><span class="axis-dot user inline"></span>${t('you')} <span class="axis-dot chara inline"></span>${charName(c)}${dice.length ? ` <span class="axis-dot user dice inline">${DICE_SVG}</span>${t('diceAxis')}` : ''}</p>
        <div class="axes">${axisRows(user, c.v, dice)}</div>
        <p class="subtype">${t('yourSubtype')} ${subTags(user) || `<span class="tag sub">${t('balanced')}</span>`}</p>
        ${quick ? `<p class="note">${t('quickNote', vars)}</p>` : ''}
      </section>

      <section class="panel plain compat">
        <h2>${t('compatTitle')}</h2>
        <div class="pair">
          <button type="button" class="pair-side" data-char="${c.id}">
            ${portrait(c)}
            <span class="pair-name">${charName(c)}</span>
            <span class="pair-role">${t('you')}</span>
          </button>
          <div class="pair-link" aria-label="${t('compatScore', { percent: L.similarity(good[0].d) })}">
            <svg viewBox="0 0 200 80" preserveAspectRatio="none" aria-hidden="true"><path class="thread" d="M0,42 C30,10 50,72 80,44 S120,10 140,40 S175,70 200,38"/></svg>
            <span class="pair-heart" aria-hidden="true">♥</span>
            <span class="pair-score">${t('compatScore', { percent: L.similarity(good[0].d) })}</span>
          </div>
          <button type="button" class="pair-side" data-char="${good[0].c.id}">
            ${portrait(good[0].c)}
            <span class="pair-name">${charName(good[0].c)}</span>
            <span class="pair-role">${typeLabel(good[0].c.mbti)}</span>
          </button>
        </div>
        <p class="note">${t('compatNote')}</p>
        <p class="sub-head">${t('moreCompat')}</p>
        <div class="tiles small">${good.slice(1).map(mm => charTile(mm.c, `<span class="tile-sim">${mm.c.mbti} · ${t('compatScore', { percent: L.similarity(mm.d) })}</span>`)).join('')}</div>
      </section>

      ${accordion('acc-near', msg('closeMatches'), msg('closeMatchesHint', { type: r.type }), `
          ${mates.length ? `
          <h3>${t('sameType', { type: r.type })}</h3>
          <div class="tiles small">${mates.map(mm => charTile(mm.c, `<span class="tile-sim">${L.similarity(mm.d)}%</span>`)).join('')}</div>` : ''}
          <h3>${t('differentType')}</h3>
          <div class="tiles small">${near.map(mm => charTile(mm.c, `<span class="tile-sim">${mm.c.mbti}・${L.similarity(mm.d)}%</span>`)).join('')}</div>`, 'plain-acc')}

      <div class="cta center">
        ${quick ? `<button type="button" class="btn primary" data-act="start">${t('takeFull', vars)}</button><button type="button" class="btn" data-act="start-quick">${t('retryQuick')}</button>` : `<button type="button" class="btn" data-act="start">${t('retake')}</button><button type="button" class="btn" data-act="start-quick">${t('startQuick', vars)}</button>`}
        <a class="btn ghost" href="#/zukan">${t('rosterLink')}</a>
      </div>`;
    app.dataset.copy = JSON.stringify(text);
    app.dataset.shareId = c.id;
    app.dataset.shareKind = '';
    if (pendingReveal) { pendingReveal = false; playReveal(c); }
  }

  // ---------- 共有されたキャラのページ(#/c/<id>) ----------
  function viewShared(id, quick) {
    const c = BY_ID.get(id);
    if (!c) { location.hash = '#/'; return; }
    const type = TYPES[c.mbti];
    const mates = CHARS.filter(x => x.mbti === c.mbti && x.id !== c.id).slice(0, 8);
    app.innerHTML = `
      <section class="result g-${type.group}">
        ${quick ? `<p class="dopa-banner"><b>${t('quickStamp')}</b>${t('quickStampNote', vars)}</p>` : ''}
        <p class="eyebrow">${t('sharedResult')}</p>
        ${charHead(c, c.mbti, `
            <p class="result-pre">${t('sharedMatch')}</p>
            <h1>${nameRuby(c)}</h1>
            ${charCatch(c)}`, true)}
        ${traitTags(c)}
        ${worksLine(c)}
        ${charDesc(c)}
        <p class="type-blurb"><b>${typeLabel(c.mbti)}</b> ${esc(type.blurb)}</p>
        <div class="axes">${axisRows(null, c.v)}</div>
        <p class="more"><a href="${esc(c.url)}" hreflang="ja" target="_blank" rel="noopener">${t('pixivRead', { name: c.name })}</a></p>
        ${garakutaLink(c)}
      </section>
      ${mates.length ? `
      <section class="panel">
        <h2>${t('sameType', { type: c.mbti })}</h2>
        <div class="tiles">${mates.map(x => charTile(x)).join('')}</div>
      </section>` : ''}
      <div class="cta center">
        <button type="button" class="btn primary" data-act="start" data-from="shared-bottom">${t('tryYourself', vars)}</button>
        <button type="button" class="btn" data-act="start-quick" data-from="shared-bottom">${t('startQuick', vars)}</button>
        <a class="btn ghost" href="#/zukan">${t('rosterLink')}</a>
      </div>`;
  }

  // ---------- 図鑑 ----------
  function viewZukan() {
    const groups = ['NT', 'NF', 'SJ', 'SP'];
    app.innerHTML = `
      <section class="zukan-head">
        <p class="eyebrow">${t('roster')}</p>
        <h1>${t('rosterTitle', vars)}</h1>
        <p class="lede">${t('rosterIntro')}<span id="zukan-stats-note"></span></p>
        <label class="search"><span class="sr">${t('search')}</span><input type="search" id="zukan-q" placeholder="${t('searchHint')}" autocomplete="off"></label>
      </section>
      ${groups.map(g => `
        <section class="zgroup g-${g}">
          <h2 class="zgroup-title">${esc(GROUPS[g].name)}<small>${esc(GROUPS[g].note)}</small></h2>
          ${L.TYPE_ORDER.filter(key => TYPES[key].group === g).map(key => {
            const list = CHARS.filter(c => c.mbti === key);
            return `
            <div class="ztype" data-type="${key}">
              <div class="ztype-head">${typeBadge(key)}<span class="count">${t('count', { count: list.length })}</span></div>
              <p class="ztype-blurb">${esc(TYPES[key].blurb)}</p>
              <div class="tiles">${list.map(c => charTile(c)).join('') || `<p class="note">${t('noType')}</p>`}</div>
            </div>`;
          }).join('')}
        </section>`).join('')}
      <p class="note center" id="zukan-empty" hidden>${t('noResults')}</p>`;
    const input = document.getElementById('zukan-q');
    input.addEventListener('input', () => {
      const normalize = name => name.normalize('NFKC').toLocaleLowerCase(lang);
      const q = normalize(input.value.trim());
      let any = false;
      app.querySelectorAll('.ztype').forEach(sec => {
        let shown = 0;
        sec.querySelectorAll('.tile').forEach(tile => {
          const c = BY_ID.get(tile.dataset.char);
          const hit = !q || [c.name, c.originalName, c.kana].some(name => normalize(name).includes(q));
          tile.hidden = !hit;
          if (hit) shown += 1;
        });
        sec.hidden = q !== '' && shown === 0;
        if (shown) any = true;
      });
      app.querySelectorAll('.zgroup').forEach(g => { g.hidden = !g.querySelector('.ztype:not([hidden])'); });
      document.getElementById('zukan-empty').hidden = any;
    });
    statsReady.then(fillPickRates);
  }

  // ---------- 詳細ダイアログ ----------
  function dialogLanguageLinks(id) {
    return languageLinks.map(link => {
      const dir = link.dataset.language;
      return `<a data-language="${dir}" href="${withLanguage(dir, '#/zukan/' + id)}" lang="${link.lang}" hreflang="${link.lang}"${dir === locale.dir ? ' aria-current="page"' : ''}>${esc(link.textContent)}</a>`;
    }).join('');
  }

  function openDetail(id) {
    const c = BY_ID.get(id);
    if (!c) return;
    const type = TYPES[c.mbti];
    dialog.className = `detail g-${type.group}`;
    dialog.innerHTML = `
      <button type="button" class="close" data-act="close" aria-label="${t('close')}">×</button>
      ${charHead(c, c.mbti, `
          <h2>${nameRuby(c)}</h2>
          ${charCatch(c)}`)}
      ${traitTags(c)}
      ${worksLine(c)}
      ${charDesc(c)}
      ${pickLine(c.id)}
      <div class="axes">${axisRows(null, c.v)}</div>
      <p class="more"><a href="${esc(c.url)}" hreflang="ja" target="_blank" rel="noopener">${t('pixivShort')}</a> ／ <a href="#/c/${c.id}">${t('detailPermalink')}</a></p>
      ${garakutaLink(c)}
      <nav class="languages detail-languages" aria-label="${t('languageNav')}">${dialogLanguageLinks(c.id)}</nav>`;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  // ---------- ルーティングとイベント ----------
  function syncLanguageLinks(hash) {
    for (const link of languageLinks) link.href = withLanguage(link.dataset.language, hash);
  }

  const languageVisitKey = 'toho-i18n-language-visit';
  function isLanguageVisit() {
    if (!GC_SITE) return false;
    try {
      const target = sessionStorage.getItem(languageVisitKey);
      sessionStorage.removeItem(languageVisitKey);
      return target === location.href;
    } catch { return false; }
  }

  function route(trackVisit = true) {
    const hash = location.hash || '#/';
    const [h, query] = hash.split('?');
    if (dialog.open) dialog.close();
    syncLanguageLinks(hash);
    clearShareCard();
    if (trackVisit) track(pageOf(h));
    if (h === '#/quiz' || h === '#/quiz-quick') {
      const m = h === '#/quiz' ? 'full' : 'quick';
      if (mode !== m) { mode = m; restoreQuiz(); }
      viewQuiz();
    } else if (h === '#/result') {
      viewResult('full', trackVisit);
    } else if (h === '#/result-quick') {
      viewResult('quick', trackVisit);
    } else if (h === '#/zukan' || h.startsWith('#/zukan/')) {
      viewZukan();
      if (h !== '#/zukan') openDetail(h.slice('#/zukan/'.length));
    } else if (h.startsWith('#/c/')) {
      let id;
      try { id = decodeURIComponent(h.slice('#/c/'.length)); } catch { id = ''; }
      viewShared(id, query === 'quick');
    } else {
      viewHome();
    }
    window.scrollTo(0, 0);
  }

  dialog.addEventListener('close', () => {
    if (!dialog.open && location.hash.startsWith('#/zukan/')) {
      history.replaceState(null, '', '#/zukan');
      syncLanguageLinks('#/zukan');
    }
  });

  document.addEventListener('click', e => {
    const languageLink = e.target.closest('a[data-language]');
    if (languageLink) {
      if (GC_SITE && languageLink.dataset.language !== locale.dir && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
        try { sessionStorage.setItem(languageVisitKey, languageLink.href); } catch { /* Navigation remains available. */ }
      }
      return;
    }
    const choice = e.target.closest('.choice');
    if (choice) { answer(Number(choice.dataset.value)); return; }
    const tile = e.target.closest('[data-char]');
    if (tile) { openDetail(tile.dataset.char); return; }
    const kind = e.target.closest('.share-kind .kind');
    if (kind) { setShareKind(kind.dataset.kind); return; }
    const ext = e.target.closest('a.btn.garakuta, a.work.link, a.btn[download][href], .share-body a[data-sns]');
    if (ext) {
      if (ext.matches('.btn.garakuta')) track(`garakuta/${ext.dataset.character}`, '週刊東方キャラクターへ', true);
      else if (ext.matches('.work.link')) track(`work/${ext.dataset.work}`, '登場作品のリンク', true);
      else if (ext.matches('[download]')) track('share/save', '画像を保存', true);
      else track(`share/${ext.dataset.sns}`, ext.textContent.trim(), true);
    }
    const tog = e.target.closest('[data-toggle]');
    if (tog) {
      toggleCollapse(tog);
      if (tog.dataset.toggle === 'share-body' && tog.classList.contains('is-open')) {
        track('share/open', msg('share'), true);
        refreshShareImage();
      }
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) { if (e.target === dialog) dialog.close(); return; }
    // 診断を始めた場所(計測用): ボタンの data-from、なければ今の画面から
    const startFrom = el => el.dataset.from || (location.hash.startsWith('#/result') ? 'result' : location.hash.startsWith('#/c/') ? 'shared' : location.hash.startsWith('#/zukan') ? 'zukan' : 'home');
    switch (act.dataset.act) {
      case 'start': track('start/full', '36問をはじめる', true); track(`start-from/${startFrom(act)}`, '診断を始めた場所', true); startQuiz(true, 'full'); break;
      case 'start-quick': track('start/quick', 'ドパガキモードをはじめる', true); track(`start-from/${startFrom(act)}`, '診断を始めた場所', true); startQuiz(true, 'quick'); break;
      case 'resume': startQuiz(false, 'full'); break;
      case 'prev': if (qIndex > 0) moveQuestion(qIndex - 1); break;
      case 'next': if (qIndex < M().count - 1) moveQuestion(qIndex + 1); break;
      case 'close': dialog.close(); break;
      case 'copy': copy(postText(JSON.parse(app.dataset.copy || '{"head":"","detail":""}'), app.dataset.shareId), msg('copiedText')); break;
      case 'copy-link': track('share/link', 'リンクをコピー', true); copy(shareUrl(app.dataset.shareId), msg('copiedLink')); break;
      case 'share-image': track('share/image', '画像を共有', true); shareImage(); break;
    }
  });

  document.addEventListener('keydown', e => {
    if ((location.hash !== '#/quiz' && location.hash !== '#/quiz-quick') || dialog.open || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key >= '1' && e.key <= '5') { answer(L.CHOICES[Number(e.key) - 1].value); e.preventDefault(); }
    else if (e.key === 'ArrowLeft' && qIndex > 0) moveQuestion(qIndex - 1);
  });

  window.addEventListener('hashchange', () => route());

  // 途中の回答があれば引き継ぐ(設問画面を直接開いたとき用)
  mode = location.hash === '#/quiz-quick' || location.hash === '#/result-quick' ? 'quick' : 'full';
  restoreQuiz();
  route(!isLanguageVisit());
})();
