// サイトアイコン（favicon・PWA・Apple）を SiteHeader の「¥」マークから作る
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const PUBLIC_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'public');

// iOS は角丸を自動で付けるため、apple だけ角を丸めない
const mark = (size, radius) => `<!doctype html><style>*{margin:0}svg{display:block}</style>
<svg width="${size}" height="${size}" viewBox="0 0 26 26"><rect width="26" height="26" rx="${radius}" fill="#cf3412" />
<path d="M7 6.5l6 7 6-7M13 13.5v7M8 14h10M8 17.5h10" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" /></svg>`;

// PNG をそのまま格納した ICO
function toIco(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = header.length;
  images.forEach(({ size, png }, i) => {
    const at = 6 + 16 * i;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4);
    header.writeUInt16LE(32, at + 6);
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(i => i.png)]);
}

const browser = await puppeteer.launch({ headless: true });
try {
  const page = await browser.newPage();
  const render = async (size, radius = 5) => {
    await page.setViewport({ width: size, height: size });
    await page.setContent(mark(size, radius));
    return Buffer.from(await page.screenshot({ type: 'png', omitBackground: true }));
  };
  await writeFile(resolve(PUBLIC_DIR, 'icon-512.png'), await render(512));
  await writeFile(resolve(PUBLIC_DIR, 'icon-192.png'), await render(192));
  await writeFile(resolve(PUBLIC_DIR, 'apple-touch-icon.png'), await render(180, 0));
  await writeFile(resolve(PUBLIC_DIR, 'favicon.ico'), toIco([
    { size: 16, png: await render(16) },
    { size: 32, png: await render(32) },
  ]));
  console.log('icons written');
} finally {
  await browser.close();
}
