import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const width = 1200;
const height = 630;
const background = (width, height, color) => ({ create: { width, height, channels: 3, background: color } });

export async function buildPreviews(docs, characters) {
  const directory = path.join(docs, 'img/og/preview');
  await fs.mkdir(directory, { recursive: true });
  const art = id => path.join(docs, 'img/chars', id + '.webp');
  const characterPreview = async ({ id, color, soft }) => {
    const portrait = await sharp(art(id)).resize(420, 524, { fit: 'contain', background: '#ffffff' }).png().toBuffer();
    await sharp(background(width, height, soft)).composite([
      { input: background(1200, 14, color), left: 0, top: 0 },
      { input: background(432, 536, color), left: 384, top: 47 },
      { input: portrait, left: 390, top: 53 },
    ]).jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(directory, id + '.jpg'));
  };
  // Limit concurrent Sharp jobs on local machines.
  for (let i = 0; i < characters.length; i += 8) {
    await Promise.all(characters.slice(i, i + 8).map(characterPreview));
  }
  const siteArt = await Promise.all(['reimu', 'marisa', 'sakuya', 'youmu'].map(async (id, index) => ({
    input: await sharp(art(id)).resize(240, 300, { fit: 'contain', background: '#ffffff' }).png().toBuffer(),
    left: 84 + 264 * index,
    top: index % 2 ? 180 : 150,
  })));
  await sharp(background(width, height, '#fbe3ec')).composite(siteArt)
    .jpeg({ quality: 84, mozjpeg: true }).toFile(path.join(directory, 'site.jpg'));
}
