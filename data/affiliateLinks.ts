import plans from "./plans.json";

type AffiliateEntry = {
  link: string;
  // A8.net 等のインプレッション計測用 1px 画像。無い ASP は空文字
  impression: string;
  // リンク先が事業者の公式サイトではない場合の窓口名。CTA の文言と注記に使う
  via?: string;
  note?: string;
};

const YSTATION = {
  // A8「Y!mobile正規取扱店【Yステーション】」(s00000018938002) 素材001。2026-12-27 に管理画面で取得
  link: "https://px.a8.net/svt/ejp?a8mat=4B1MHQ+AZXA2A+424K+BWVTE",
  impression: "https://www10.a8.net/0.gif?a8mat=4B1MHQ+AZXA2A+424K+BWVTE",
  via: "Y!mobile正規取扱店の申込サイト",
  note: "リンク先はワイモバイルの正規取扱店（Yステーション）の申込サイトです。特典や適用条件は公式サイトと異なる場合があります。",
};

// ASP 提携が通ったらここに追加するだけで、/carriers・詳細ページ・診断結果の CTA が
// アフィリエイトリンクに切り替わる（/carriers では「公式サイトへ」ボタンが自動で出る）
const affiliateLinks: Record<string, AffiliateEntry> = {
  ahamo_30gb: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1MHQ+B5A6IA+4TIO+5ZEMP",
    impression: "https://www18.a8.net/0.gif?a8mat=4B1MHQ+B5A6IA+4TIO+5ZEMP",
  },
  ahamo_110gb: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1MHQ+B5A6IA+4TIO+5ZEMP",
    impression: "https://www18.a8.net/0.gif?a8mat=4B1MHQ+B5A6IA+4TIO+5ZEMP",
  },
  ymobile_simple3_s: YSTATION,
  ymobile_simple3_m: YSTATION,
};

// 公式サイトURLは plans.json の source_url（料金確認に使ったページ）を正とする
const officialLinks: Record<string, string> = Object.fromEntries(
  plans.map(p => [p.affiliate_key, p.source_url]),
);

export function getLink(affiliateKey: string): string {
  return affiliateLinks[affiliateKey]?.link ?? officialLinks[affiliateKey] ?? "#";
}

export function isAffiliate(affiliateKey: string): boolean {
  return affiliateKey in affiliateLinks;
}

export function getImpression(affiliateKey: string): string | null {
  return affiliateLinks[affiliateKey]?.impression || null;
}

// 申込ボタンの文言と注記。代理店の申込サイトを「公式サイト」と表示しないため
export function getMobileCta(affiliateKey: string): { label: string; note: string | null } {
  const entry = affiliateLinks[affiliateKey];
  return { label: `${entry?.via ?? '公式サイト'}へ`, note: entry?.note ?? null };
}
