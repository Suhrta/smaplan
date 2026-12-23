import kaisenPlans from "./kaisen-plans.json";

type AffiliateEntry = {
  link: string;
  impression: string;
  // リンク先が事業者の公式サイトではない場合の窓口名。CTA の文言と注記に使う
  // （代理店の申込サイトを「公式サイト」と表示しないため）
  via?: string;
  note?: string;
};

const AGENCY_NOTE = 'リンク先は正規代理店の申込サイトです。特典や適用条件は公式サイトと異なる場合があります。';

const kaisenAffiliateLinks: Record<string, AffiliateEntry> = {
  docomo_hikari: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+AUKDMA+3SPO+NU729",
    impression: "https://www11.a8.net/0.gif?a8mat=4B1OTT+AUKDMA+3SPO+NU729",
    via: "正規代理店の申込サイト",
    note: AGENCY_NOTE,
  },
  softbank_hikari: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+B1PKVM+348K+1BNYOX",
    impression: "https://www19.a8.net/0.gif?a8mat=4B1OTT+B1PKVM+348K+1BNYOX",
    via: "正規代理店の申込サイト",
    note: AGENCY_NOTE,
  },
  au_hikari: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+AVR8TU+50+64C3K1",
    impression: "https://www13.a8.net/0.gif?a8mat=4B1OTT+AVR8TU+50+64C3K1",
    via: "GMOとくとくBBの申込サイト",
    note: "リンク先はauひかりの提携プロバイダー（GMOとくとくBB）の申込サイトです。特典や適用条件はau公式サイトと異なります。",
  },
  nuro_hikari: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+AZXA2A+2VMU+67Z9T",
    impression: "https://www18.a8.net/0.gif?a8mat=4B1OTT+AZXA2A+2VMU+67Z9T",
  },
  // GMOとくとくBB光の公式LP（gmobb.jp/lp/gmohikari/、料金確認ページと同じ）に飛ぶことを 2026-12-23 に確認
  // 旧リンク 4B1OTT+B8US4Y+50+3H48S2 はプロバイダー乗り換え、+3HQ3TD は WiMAX のページで別商品
  gmobb_hikari: {
    link: "https://px.a8.net/svt/ejp?a8mat=4BIWS8+6DTCAA+50+6MM3TU",
    impression: "https://www15.a8.net/0.gif?a8mat=4BIWS8+6DTCAA+50+6MM3TU",
  },
  biglobe_hikari: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+AWCOFM+3HKU+1BNYOX",
    impression: "https://www10.a8.net/0.gif?a8mat=4B1OTT+AWCOFM+3HKU+1BNYOX",
    via: "正規代理店の申込サイト",
    note: AGENCY_NOTE,
  },
  softbank_air: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+ARL7LE+3SPO+3N1I8Y",
    impression: "https://www10.a8.net/0.gif?a8mat=4B1OTT+ARL7LE+3SPO+3N1I8Y",
    via: "正規代理店の申込サイト",
    note: AGENCY_NOTE,
  },
  wimax_home: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+B5VM42+B4+2BHEG1",
    impression: "https://www14.a8.net/0.gif?a8mat=4B1OTT+B5VM42+B4+2BHEG1",
    via: "BIGLOBE WiMAXの申込サイト",
    note: "掲載料金はUQ WiMAXの料金です。リンク先はBIGLOBE WiMAXで、料金・特典が異なります。",
  },
  wimax_mobile: {
    link: "https://px.a8.net/svt/ejp?a8mat=4B1OTT+B72HBM+1QFI+2NCKJ6",
    impression: "https://www12.a8.net/0.gif?a8mat=4B1OTT+B72HBM+1QFI+2NCKJ6",
    via: "DTI WiMAXの申込サイト",
    note: "掲載料金はUQ WiMAXの料金です。リンク先はDTI WiMAXで、料金・特典が異なります。",
  },
  eo_hikari: {
    link: "https://h.accesstrade.net/sp/cc?rk=0100q48c00or4w",
    impression: "",
  },
};

// 公式サイトURLは kaisen-plans.json の source_url（料金確認に使ったページ）を正とする
const kaisenOfficialLinks: Record<string, string> = Object.fromEntries(
  kaisenPlans.map(p => [p.id, p.source_url]),
);

export function getKaisenLink(id: string): string {
  return kaisenAffiliateLinks[id]?.link ?? kaisenOfficialLinks[id] ?? "#";
}

export function getKaisenImpression(id: string): string | null {
  return kaisenAffiliateLinks[id]?.impression || null;
}

export function getKaisenCta(id: string): { label: string; note: string | null } {
  const entry = kaisenAffiliateLinks[id];
  return { label: `${entry?.via ?? "公式サイト"}へ`, note: entry?.note ?? null };
}

export function isKaisenAffiliate(id: string): boolean {
  return id in kaisenAffiliateLinks;
}
