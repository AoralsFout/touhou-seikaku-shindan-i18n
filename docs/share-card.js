// Shared result card renderer. Social crawlers get a separate, text-free preview.
(function () {
  'use strict';

  const colors = {
    NT: ['#5a48b5', '#ebe7fa'],
    NF: ['#c22f6c', '#fbe3ec'],
    SJ: ['#2c6aa6', '#e1eef9'],
    SP: ['#a65c06', '#fbecd2'],
  };

  function wrap(ctx, text, width, lang, maxLines) {
    const words = Array.from(new Intl.Segmenter(lang, { granularity: 'word' }).segment(text), part => part.segment);
    const lines = [];
    let line = '';
    for (const word of words) {
      if (line && ctx.measureText(line + word).width > width) {
        lines.push(line.trimEnd());
        line = '';
      }
      line += line ? word : word.trimStart();
    }
    if (line) lines.push(line.trimEnd());
    if (lines.length > maxLines) lines[maxLines - 1] = lines[maxLines - 1].trimEnd() + '…';
    return lines.slice(0, maxLines);
  }

  async function render({ character, group, language, assetRoot, detailed, quick, labels }) {
    const portrait = new Image();
    portrait.src = assetRoot + 'img/chars/' + character.id + '.webp';
    await portrait.decode();

    const width = 1200;
    const height = detailed ? 900 : 630;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const [main, soft] = colors[group];
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-display').trim();
    const font = (size, weight = 600) => weight + ' ' + size + 'px ' + family;
    const fontText = [character.name, character.catch, ...character.traits, ...Object.values(labels),
      detailed ? character.desc : ''].join(' ');
    await Promise.all([document.fonts.load(font(52, 700), fontText), document.fonts.load(font(24), fontText)]);

    const rect = (x, y, w, h, radius, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, radius);
      ctx.fill();
    };
    const text = (value, x, y, size, color, weight, limit) => {
      ctx.fillStyle = color;
      ctx.font = font(size, weight);
      ctx.fillText(value, x, y, limit);
    };
    const paragraph = (value, x, y, w, size, step, maxLines, color, weight) => {
      ctx.font = font(size, weight);
      const lines = wrap(ctx, value, w, language, maxLines);
      lines.forEach((line, index) => text(line, x, y + step * index, size, color, weight, w));
      return y + step * lines.length;
    };

    const ink = '#2a3050';
    const muted = '#5d6482';
    ctx.textBaseline = 'top';
    rect(0, 0, width, height, 0, soft);
    rect(0, 0, width, 14, 0, main);
    rect(48, 48, width - 96, height - 96, 26, '#fff');
    ctx.save();
    rect(75, 95, 320, 400, 18, soft);
    ctx.clip();
    ctx.drawImage(portrait, 75, 95, 320, 400);
    ctx.restore();

    const x = 432;
    const w = 675;
    text(labels.site, x, 98, 26, main, 700, w);
    text(labels.match, x, 151, 24, muted, 600, w);
    const profileY = paragraph(character.name, x, 189, w, 58, 66, 2, ink, 700);
    text(labels.type, x, profileY + 12, 30, main, 700, w);
    const taglineY = paragraph(character.catch, x, profileY + 65, w, 28, 35, 2, ink, 700);

    let tagX = x;
    let tagY = taglineY + 13;
    for (const tag of character.traits) {
      ctx.font = font(20, 700);
      const tagWidth = Math.min(w, ctx.measureText(tag).width + 28);
      if (tagX + tagWidth > x + w) { tagX = x; tagY += 37; }
      rect(tagX, tagY, tagWidth, 31, 15, soft);
      text(tag, tagX + 14, tagY + 5, 20, main, 700, tagWidth - 28);
      tagX += tagWidth + 10;
    }

    if (detailed) {
      ctx.strokeStyle = soft;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(76, 526); ctx.lineTo(1124, 526); ctx.stroke();
      const bottom = paragraph(character.desc, 76, 551, 1048, 27, 35, 5, ink, 600);
      paragraph(labels.blurb, 76, bottom + 10, 1048, 22, 29, quick ? 1 : 2, muted, 600);
    }
    if (quick) {
      const x = detailed ? 620 : 75;
      const y = detailed ? 763 : 498;
      const stampWidth = detailed ? 480 : 320;
      rect(x, y, stampWidth, 46, 12, '#c1121f');
      text(labels.quickTitle, x + 14, y + 4, 20, '#fff', 700, stampWidth - 28);
      text(labels.quickNote, x + 14, y + 26, 15, '#fff', 600, stampWidth - 28);
    }
    text(labels.credit, 76, height - 78, 18, muted, 600, 530);
    ctx.textAlign = 'right';
    text(labels.url, 1124, height - 78, 17, muted, 600, 510);
    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Unable to encode result card')), 'image/jpeg', 0.9);
    });
  }

  window.TohoShareCard = { render };
})();
