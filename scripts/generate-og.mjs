import { mkdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUTPUT_PATH = resolve(__dirname, '..', 'public', 'og-image.png');

const HTML = `<!doctype html>
<html lang="ja">
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500;700;800&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { width: 1200px; height: 630px; overflow: hidden; background: #cf3412; color: #fff; font-family: 'Noto Sans JP', sans-serif; font-weight: 800; }
    .art { position: absolute; left: 70px; top: 44px; width: 1060px; }
    .art text { font-size: 120px; font-weight: 800; letter-spacing: -0.03em; }
    .foot { position: absolute; left: 70px; right: 70px; bottom: 44px; display: flex; justify-content: space-between; align-items: center; font-size: 32px; }
    .foot span { display: flex; align-items: center; gap: 14px; }
  </style>
</head>
<body>
  <!-- トップページのメインビジュアル（app/components/HeroCut.tsx）の切り終わった状態 -->
  <svg class="art" viewBox="0 0 900 400" overflow="visible">
    <path d="M654 40H760V180H654Z" fill="#fff" /><path d="M654 162H760V180H654Z" fill="#e3e0da" />
    <rect x="704" y="-22" width="186" height="350" rx="30" fill="#161a21" /><rect x="716" y="-8" width="162" height="322" rx="19" fill="#ffd21f" /><rect x="770" y="4" width="54" height="13" rx="6.5" fill="#161a21" />
    <path d="M758 106l39 47 39-47M797 153v72M763 172h68M763 198h68" fill="none" stroke="#161a21" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" />
    <g transform="translate(-12) rotate(3.2 0 110)">
      <path d="M0 40H655V180H0l12-14-12-14 12-14-12-14 12-14-12-14 12-14-12-14 12-14L0 40Z" fill="#fff" /><path d="M0 180l12-14H655V180Z" fill="#e3e0da" />
      <text x="26" y="150" fill="#161a21">スマホ代、</text>
    </g>
    <text x="26" y="342" fill="#fff">ばっさり。</text>
    <g transform="translate(650 274) rotate(4)">
      <g transform="rotate(-13)"><path d="M-9 14L-13-20Q-12-120 3-172Q13-110 11 14Z" fill="#eef0f3" /><path d="M3-172Q13-110 11 14L2 14Q6-90 3-172Z" fill="#b9c0ca" /><path d="M0 8L24 62" stroke="#161a21" stroke-width="19" stroke-linecap="round" /><ellipse cx="37" cy="92" rx="25" ry="33" fill="none" stroke="#161a21" stroke-width="15" /></g>
      <g transform="rotate(13)"><path d="M9 14L13-20Q12-120-3-172Q-13-110-11 14Z" fill="#fff" /><path d="M-3-172Q-13-110-11 14L-2 14Q-6-90-3-172Z" fill="#cfd5dd" /><path d="M0 8L-24 62" stroke="#161a21" stroke-width="19" stroke-linecap="round" /><ellipse cx="-37" cy="92" rx="25" ry="33" fill="none" stroke="#161a21" stroke-width="15" /></g>
      <circle r="13" fill="#161a21" />
    </g>
  </svg>
  <div class="foot">
    <span><svg width="48" height="48" viewBox="0 0 26 26"><rect width="26" height="26" rx="5" fill="#fff" /><path d="M7 6.5l6 7 6-7M13 13.5v7M8 14h10M8 17.5h10" fill="none" stroke="#cf3412" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" /></svg>スマートプラン</span>
    <span>スマホ料金とネット回線の比較・無料診断</span>
  </div>
</body>
</html>`;

async function main() {
  await mkdir(dirname(OUTPUT_PATH), { recursive: true });
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
    await page.setContent(HTML, { waitUntil: 'networkidle0' });
    await page.evaluateHandle('document.fonts.ready');
    await page.screenshot({ path: OUTPUT_PATH, type: 'png', omitBackground: false });
    console.log(`OG image written to ${OUTPUT_PATH}`);
  } finally {
    await browser.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
