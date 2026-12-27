// 各社名のバッジに付ける色。ロゴは使用の許諾が必要なため使わず、社名の文字＋色の印で見分けられるようにする。
// 色は各社のイメージに近い色を小さな印に使うだけで、ロゴの形や書体はまねない。
// 上から順に、名前に含まれる語で判定する（「ドコモ光」より先に「ahamo」などを置く）
const BRAND_COLORS: Array<[RegExp, string]> = [
  [/ahamo/i, '#16a6b6'],
  [/povo/i, '#d9a400'],
  [/irumo/i, '#c4002f'],
  [/ドコモ|docomo/i, '#c4002f'],
  [/UQ/i, '#d6006f'],
  [/au/i, '#eb5505'],
  [/Y!mobile|ワイモバイル/i, '#e60033'],
  [/LINEMO/i, '#06b33a'],
  [/ソフトバンク|SoftBank/i, '#8a8f98'],
  [/楽天|Rakuten/i, '#bf0000'],
  [/IIJ/i, '#003f8f'],
  [/mineo/i, '#00a65a'],
  [/日本通信/, '#1d4e9a'],
  [/イオン/, '#b4006e'],
  [/NURO/i, '#161a21'],
  [/GMO/i, '#005bac'],
  [/ビッグローブ|BIGLOBE/i, '#0077c8'],
  [/eo光/, '#f08300'],
  [/So-net/i, '#0054a6'],
  [/おてがる/, '#ff8a00'],
  [/WiMAX/i, '#0067b8'],
];

export function brandColor(name: string): string {
  return BRAND_COLORS.find(([re]) => re.test(name))?.[1] ?? '#9aa0a8';
}

// 長い正式名をバッジ用に短くする（例: 「GMO光アクセス（GMOとくとくBB光）」→「GMO光アクセス」）
export function badgeLabel(name: string): string {
  return name.replace(/（.*?）/g, '').trim();
}
