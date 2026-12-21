// 詳細ページ（/kaisen/[slug]）がある回線。診断ページは表示側で動くため、本文データ全体を読み込まず ID だけ持つ。
// data/kaisen-contents.json に回線を追加したら、ここにも追加する
export const KAISEN_PAGE_IDS: ReadonlySet<string> = new Set([
  'docomo_hikari',
  'softbank_hikari',
  'au_hikari',
  'nuro_hikari',
  'gmobb_hikari',
  'rakuten_hikari',
  'biglobe_hikari',
  'docomo_home5g',
  'softbank_air',
  'wimax_home',
]);
