// 光回線おすすめページ（/hikari）の料金データ。
// 金額はすべて税込。各社の公式ページで確認した数字だけを入れ、確認できない項目は null にする（推測で埋めない）。
// 料金を直したら HIKARI_UPDATED_AT と、その行の checkedAt・sources も更新する。

export const HIKARI_UPDATED_AT = '2026-12-27';
export const EFFECTIVE_MONTHS = 36;

type Offer = {
  // [月額, その金額で払う月数]。合計が EFFECTIVE_MONTHS になるように入れる。必須機器の料金も含める
  schedule: Array<[number, number]> | null;
  monthly: string;
  monthlyNote?: string;
  // 事務手数料・登録料
  fee: number | null;
  construction: string;
  constructionNote: string;
  // 36か月使ったときに手元に残る工事費（割引・ポイント還元後）
  constructionNet: number | null;
};

export type HikariRow = {
  id: string;
  name: string;
  speed: string;
  mansionSpeed?: string;
  term: string;
  house: Offer;
  mansion: Offer;
  cashback: string;
  cashbackNote: string;
  // 実質月額に入れる特典額（誰でも対象になり、受付中と確認できたものだけ）
  cashbackAmount: number;
  setDiscount: string;
  setNote: string;
  checkedAt: string;
  sources: Array<{ label: string; url: string }>;
};

const yen = (n: number) => n.toLocaleString('ja-JP');

export const HIKARI_ROWS: HikariRow[] = [
  {
    id: 'docomo_hikari',
    name: 'ドコモ光',
    speed: '1ギガ（タイプA）',
    term: '2年・自動更新',
    house: {
      schedule: [[5720, 36]], monthly: '5,720円', fee: 4950,
      construction: '28,600円', constructionNote: '同額のdポイントを24か月に分けて還元', constructionNet: 0,
    },
    mansion: {
      schedule: [[4400, 36]], monthly: '4,400円', fee: 4950,
      construction: '28,600円', constructionNote: '同額のdポイントを24か月に分けて還元', constructionNet: 0,
    },
    cashback: 'dポイント 20,000pt',
    cashbackNote: '公式Webからの新規申し込み。期間・用途限定、有効期限6か月',
    cashbackAmount: 20000,
    setDiscount: '最大1,210円/月',
    setNote: 'ドコモ。ahamoは対象外',
    checkedAt: '2026-12-25',
    sources: [
      { label: '料金', url: 'https://www.docomo.ne.jp/internet/hikari/charge/' },
      { label: '工事料特典', url: 'https://www.docomo.ne.jp/campaign_event/hikari_shinkikojiryo_free/' },
      { label: '申込特典', url: 'https://www.docomo.ne.jp/campaign_event/hikari1g_dpoint_official/' },
    ],
  },
  {
    id: 'softbank_hikari',
    name: 'ソフトバンク光',
    speed: '1ギガ（SoftBank 光＋）',
    term: '2年・自動更新',
    house: {
      schedule: [[6050, 36]], monthly: '6,050円', fee: 4950,
      construction: '47,520円', constructionNote: '7か月目から24か月、同額を割引', constructionNet: 0,
    },
    mansion: {
      schedule: [[4510, 36]], monthly: '4,510円', fee: 4950,
      construction: '47,520円', constructionNote: '7か月目から24か月、同額を割引', constructionNet: 0,
    },
    cashback: '現金なし（月額割引）',
    cashbackNote: '乗り換えか引っ越しの人は「2ねんメガ得割」で24か月割引。条件つきなので実質月額には入れていません',
    cashbackAmount: 0,
    setDiscount: '1,100〜1,650円/月',
    setNote: 'ソフトバンク1,100円、ワイモバイル1,650円（対象プランの場合）。月550円〜の指定オプションが必要',
    checkedAt: '2026-12-25',
    sources: [
      { label: '料金', url: 'https://www.softbank.jp/internet/sbhikari/price/' },
      { label: '工事費割引', url: 'https://www.softbank.jp/internet/campaigns/list/sbhikari-koujihi-2026/' },
      { label: '2ねんメガ得割', url: 'https://www.softbank.jp/internet/campaigns/list/sbhikariplus-ninen-megatoku/' },
    ],
  },
  {
    id: 'au_hikari',
    name: 'auひかり',
    speed: '1ギガ',
    mansionSpeed: '最大100メガ（タイプV）',
    term: '戸建て3年・マンション2年',
    house: {
      schedule: [[6710, 12], [6600, 12], [6490, 12]], monthly: '6,710円',
      monthlyNote: '2027年1月からの料金。電話（770円）込み。2年目6,600円、3年目から6,490円', fee: 4950,
      construction: '48,950円', constructionNote: 'ネットと電話の申し込みで、35か月で同額を割引', constructionNet: 0,
    },
    mansion: {
      schedule: [[4510, 36]], monthly: '4,510円',
      monthlyNote: '2027年1月からの料金。タイプV・16契約以上、電話なし', fee: 4950,
      construction: '33,000円', constructionNote: '23か月で同額を割引', constructionNet: 0,
    },
    cashback: '乗り換え時のみ',
    cashbackNote: '他社の違約金相当を最大30,000円還元。負担がない人は対象外なので、実質月額には入れていません',
    cashbackAmount: 0,
    setDiscount: '最大1,100円/月',
    setNote: 'au・UQモバイル。電話の契約が必要',
    checkedAt: '2026-12-25',
    sources: [
      { label: '戸建て料金', url: 'https://www.au.com/internet/auhikari_1g/charge/' },
      { label: 'マンション料金', url: 'https://www.au.com/internet/mansion/typeV/' },
      { label: '初期費用割引', url: 'https://www.au.com/internet/campaign/discount_home/' },
    ],
  },
  {
    id: 'biglobe_hikari',
    name: 'ビッグローブ光',
    speed: '1ギガ',
    term: '3年・自動更新',
    house: {
      schedule: [[5478, 36]], monthly: '5,478円', fee: 3300,
      construction: '最大28,600円', constructionNote: '36か月で同額を値引き', constructionNet: 0,
    },
    mansion: {
      schedule: [[4378, 36]], monthly: '4,378円', fee: 3300,
      construction: '最大28,600円', constructionNote: '36か月で同額を値引き', constructionNet: 0,
    },
    cashback: '受付期間外',
    cashbackNote: '公式の35,000円の特典は対象期間が2026年9月30日までの表示のままで、新しい特典の記載はありません（2026年12月27日確認）',
    cashbackAmount: 0,
    setDiscount: '最大1,100円/月',
    setNote: 'au・UQモバイル。光電話の契約が必要',
    checkedAt: '2026-12-27',
    sources: [
      { label: '料金', url: 'https://join.biglobe.ne.jp/ftth/hikari/price/' },
      { label: '特典', url: 'https://join.biglobe.ne.jp/ftth/hikari/campaign/' },
    ],
  },
  {
    id: 'nuro_hikari',
    name: 'NURO光',
    speed: '2.5ギガ',
    term: '3年・自動更新',
    house: {
      schedule: [[3980, 24], [6050 + 550, 12]], monthly: '3,980円',
      monthlyNote: '24か月目まで。25か月目から6,050円＋ルーター550円', fee: 6050,
      construction: '55,000円', constructionNote: '36か月で同額を割引', constructionNet: 0,
    },
    mansion: {
      schedule: [[2980, 24], [5720 + 550, 12]], monthly: '2,980円',
      monthlyNote: '24か月目まで。25か月目から5,720円＋ルーター550円', fee: 6050,
      construction: '55,000円', constructionNote: '36か月で同額を割引', constructionNet: 0,
    },
    cashback: '現在の特典は公式で確認',
    cashbackNote: '20,000円のキャッシュバックは2026年12月28日8:59で受付終了。後継の特典は2026年12月27日時点で公式に記載がありません',
    cashbackAmount: 0,
    setDiscount: '公式で要確認',
    setNote: '今回見た公式ページに割引額の記載がありませんでした',
    checkedAt: '2026-12-27',
    sources: [{ label: '料金・特典', url: 'https://www.nuro.jp/' }],
  },
  {
    id: 'eo_hikari',
    name: 'eo光',
    speed: '1ギガ',
    term: '2年（即割）',
    house: {
      schedule: [[5500 - 2220, 12], [5500, 24]], monthly: '3,280円',
      monthlyNote: '12か月目まで。13か月目から5,500円', fee: 3300,
      construction: '29,700円', constructionNote: '24回の分割と同額を割引', constructionNet: 0,
    },
    mansion: {
      schedule: null, monthly: '建物で異なる',
      monthlyNote: '最大3か月無料の特典あり（対象外の建物もあり）', fee: 3300,
      construction: '0円', constructionNote: '平日工事の場合。標準工事費が無料', constructionNet: 0,
    },
    cashback: '乗り換え時のみ',
    cashbackNote: '戸建ては他社の違約金などを最大60,000円還元。負担がない人は対象外なので、実質月額には入れていません',
    cashbackAmount: 0,
    setDiscount: 'au・UQは最大1,100円/月',
    setNote: 'au・UQはeo光電話が必要。mineoにもセット割あり（金額は公式で確認）',
    checkedAt: '2026-12-25',
    sources: [
      { label: '戸建て料金', url: 'https://eonet.jp/home/charge/pricelist/' },
      { label: '月額割引・工事費', url: 'https://eonet.jp/campaign/home/' },
      { label: 'マンション', url: 'https://eonet.jp/mansion/service/net/' },
    ],
  },
  {
    id: 'gmobb_hikari',
    name: 'GMO光アクセス（GMOとくとくBB光）',
    speed: '1ギガ',
    term: '36か月・違約金なし',
    house: {
      schedule: [[4818, 36]], monthly: '4,818円',
      monthlyNote: '申込ページの料金。通常の料金ページは5,390円', fee: 3300,
      construction: '26,400円', constructionNote: '36か月で同額を値引き。途中解約は残りを請求', constructionNet: 0,
    },
    mansion: {
      schedule: [[3773, 36]], monthly: '3,773円',
      monthlyNote: '申込ページの料金。通常の料金ページは4,290円', fee: 3300,
      construction: '25,300円', constructionNote: '36か月で同額を値引き。途中解約は残りを請求', constructionNet: 0,
    },
    cashback: '5,000円',
    cashbackNote: '申込ページからの申し込みで全員対象。受け取りは開通から11か月目に案内。乗り換えの違約金補助など条件つきの特典は実質月額に入れていません',
    cashbackAmount: 5000,
    setDiscount: 'なし',
    setNote: 'スマホを問わず同じ料金',
    checkedAt: '2026-12-27',
    sources: [
      { label: '申込ページの料金・特典', url: 'https://gmobb.jp/lp/gmohikari/' },
      { label: '料金プラン', url: 'https://gmobb.jp/service/gmohikari/price/' },
    ],
  },
];

export type HomeType = 'house' | 'mansion';

// 実質月額 ＝（月額の合計 ＋ 事務手数料 ＋ 割引後に残る工事費 − 特典）÷ 36か月。
// 1つでも確認できない項目があれば計算しない
export function effectiveMonthly(row: HikariRow, type: HomeType): number | null {
  const o = row[type];
  if (!o.schedule || o.fee === null || o.constructionNet === null) return null;
  const months = o.schedule.reduce((sum, [, m]) => sum + m, 0);
  if (months !== EFFECTIVE_MONTHS) throw new Error(`${row.id} ${type}: 月数の合計が${EFFECTIVE_MONTHS}ではありません`);
  const total = o.schedule.reduce((sum, [cost, m]) => sum + cost * m, 0);
  return Math.round((total + o.fee + o.constructionNet - row.cashbackAmount) / EFFECTIVE_MONTHS);
}

export function sortedRows(type: HomeType): Array<{ row: HikariRow; effective: number | null }> {
  return HIKARI_ROWS
    .map(row => ({ row, effective: effectiveMonthly(row, type) }))
    .sort((a, b) => (a.effective ?? Infinity) - (b.effective ?? Infinity));
}

export const feeLabel = (o: Offer) => (o.fee === null ? '事務手数料は要確認' : `事務手数料 ${yen(o.fee)}円`);

// スマホ別の対応表。1つのスマホに1社だけを割り当てる
export const CARRIER_PICKS: Array<{ carrier: string; pickId: string; reason: string; alt: string }> = [
  { carrier: 'ドコモ', pickId: 'docomo_hikari', reason: '家族のスマホも1台ごとに最大1,210円/月の割引', alt: '' },
  { carrier: 'au・UQモバイル', pickId: 'biglobe_hikari', reason: 'auひかりと同じセット割で、実質月額はこちらが安い', alt: '独自回線がよければauひかり。関西の戸建てはeo光も候補' },
  { carrier: 'ソフトバンク・ワイモバイル', pickId: 'softbank_hikari', reason: 'おうち割の対象。家族2台以上なら差が出やすい', alt: '1台だけならNURO光の実質月額とも比べる' },
  { carrier: 'mineo', pickId: 'eo_hikari', reason: 'mineoとのセット割がある', alt: '関西以外はNURO光' },
  { carrier: '楽天モバイル', pickId: 'gmobb_hikari', reason: '楽天ひかりは受付停止中。セット割なしで実質月額を優先', alt: '速度重視ならNURO光。楽天ひかりを待つなら、再開は2027年1月中旬の予定' },
  { carrier: 'ahamo・その他の格安SIM', pickId: 'gmobb_hikari', reason: 'セット割がない分、実質月額の安さで選ぶ', alt: '速度重視ならNURO光（使える地域が限られます）' },
];

// /hikari の「特徴で見る」図。行ごとに当てはまる回線を、上の料金データから自動で選ぶ
// （料金を直すと図も変わる。手で社名を書かない）
export type HikariFeature = { id: string; label: string; note: string; icon: 'yen' | 'gift' | 'phone' | 'bolt' | 'free'; rowIds: string[] };

const top3 = (type: HomeType) => sortedRows(type).filter(x => x.effective !== null).slice(0, 3).map(x => x.row.id);
const gigabit = (speed: string) => Number(speed.match(/([\d.]+)ギガ/)?.[1] ?? 0);
const hasSetDiscount = (row: HikariRow) => row.setDiscount !== 'なし' && !row.setDiscount.startsWith('公式で要確認');

export const HIKARI_FEATURES: HikariFeature[] = [
  { id: 'cheap_house', label: '実質月額が安い（戸建て）', note: `${EFFECTIVE_MONTHS}か月の実質月額が安い順に3社`, icon: 'yen', rowIds: top3('house') },
  { id: 'cheap_mansion', label: '実質月額が安い（マンション）', note: `${EFFECTIVE_MONTHS}か月の実質月額が安い順に3社`, icon: 'yen', rowIds: top3('mansion') },
  { id: 'gift', label: '申込特典を誰でももらえる', note: '乗り換えなどの条件がない特典', icon: 'gift', rowIds: HIKARI_ROWS.filter(r => r.cashbackAmount > 0).map(r => r.id) },
  { id: 'set', label: 'スマホのセット割がある', note: '対象のスマホは下の対応図で確認', icon: 'phone', rowIds: HIKARI_ROWS.filter(hasSetDiscount).map(r => r.id) },
  { id: 'free', label: '解約金がかからない', note: '途中解約でも違約金なし（工事費の残りは請求あり）', icon: 'free', rowIds: HIKARI_ROWS.filter(r => r.term.includes('違約金なし')).map(r => r.id) },
  { id: 'speed', label: '速さ重視（2ギガ以上）', note: '戸建ての最大速度', icon: 'bolt', rowIds: HIKARI_ROWS.filter(r => gigabit(r.speed) >= 2).map(r => r.id) },
];
