import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
export const IMAGES_DIR = resolve(__dirname, '..', '..', 'public', 'blog');

// サイトと同じ配色（朱・墨・黄・薄地）。カテゴリごとに背景色を変える
const TEMPLATES = {
  comparison: { bg: '#cf3412', color: '#fff', mark: '#fff', yen: '#cf3412', label: '比較' },
  review: { bg: '#161a21', color: '#fff', mark: '#cf3412', yen: '#fff', label: 'レビュー' },
  guide: { bg: '#ffd21f', color: '#161a21', mark: '#161a21', yen: '#ffd21f', label: 'ガイド' },
  knowledge: { bg: '#f5f5f3', color: '#161a21', mark: '#cf3412', yen: '#fff', label: '基礎知識' },
};

function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtml(title, category) {
  const t = TEMPLATES[category] || TEMPLATES.knowledge;
  const titleEsc = escapeHtml(title);
  return `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;800;900&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 1200px; height: 630px; }
    body {
      font-family: 'Noto Sans JP', system-ui, -apple-system, 'Segoe UI', sans-serif;
      background: ${t.bg};
      color: ${t.color};
      position: relative;
      overflow: hidden;
    }
    .container {
      position: absolute;
      inset: 0;
      padding: 64px 80px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .top { display: flex; align-items: center; }
    .badge { font-size: 30px; font-weight: 800; }
    .middle {
      display: flex;
      flex-direction: column;
      justify-content: center;
      flex: 1;
      padding: 24px 0;
    }
    .title {
      font-size: 80px;
      font-weight: 900;
      line-height: 1.32;
      letter-spacing: -0.02em;
      max-height: calc(80px * 1.32 * 4);
      overflow: hidden;
      word-break: auto-phrase;
      overflow-wrap: anywhere;
    }
    .title.long {
      font-size: 68px;
      max-height: calc(68px * 1.32 * 4);
    }
    .title.xlong {
      font-size: 60px;
      max-height: calc(60px * 1.32 * 5);
    }
    .bottom {
      display: flex;
      justify-content: flex-start;
      align-items: center;
    }
    .brand {
      display: inline-flex;
      align-items: center;
      gap: 14px;
      color: ${t.color};
    }
    .brand-text {
      display: flex;
      flex-direction: column;
      line-height: 1.15;
    }
    .brand-name {
      font-size: 22px;
      font-weight: 800;
      letter-spacing: 0.02em;
    }
    .brand-url {
      font-size: 13px;
      font-weight: 500;
      opacity: 0.75;
      letter-spacing: 0.06em;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="top">
      <span class="badge">${t.label}</span>
    </div>
    <div class="middle">
      <div class="title ${titleEsc.length >= 36 ? 'xlong' : titleEsc.length >= 24 ? 'long' : ''}">${titleEsc}</div>
    </div>
    <div class="bottom">
      <div class="brand">
        <svg width="44" height="44" viewBox="0 0 26 26"><rect width="26" height="26" rx="5" fill="${t.mark}" /><path d="M7 6.5l6 7 6-7M13 13.5v7M8 14h10M8 17.5h10" fill="none" stroke="${t.yen}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>
        <span class="brand-text">
          <span class="brand-name">スマートプラン</span>
          <span class="brand-url">smaplan.com</span>
        </span>
      </div>
    </div>
  </div>
</body>
</html>`;
}

export async function generateHeaderImage({ browser, slug, title, category }) {
  await mkdir(IMAGES_DIR, { recursive: true });
  const outputPath = resolve(IMAGES_DIR, `${slug}.png`);
  const html = buildHtml(title, category);
  const page = await browser.newPage();
  try {
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle0' });
    await page.evaluateHandle('document.fonts.ready');
    await page.screenshot({ path: outputPath, type: 'png', omitBackground: false });
  } finally {
    await page.close();
  }
  return outputPath;
}
