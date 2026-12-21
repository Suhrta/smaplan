import Link from 'next/link';
import mobilePlans from '@/data/plans.json';
import kaisenPlans from '@/data/kaisen-plans.json';
import kaisenContents from '@/data/kaisen-contents.json';
import { getLink, getImpression, isAffiliate } from '@/data/affiliateLinks';
import {
  getKaisenCta, getKaisenImpression, getKaisenLink, isKaisenAffiliate,
} from '@/data/kaisenAffiliateLinks';
import { TrackedLink } from './TrackedLink';
import { formatVerifiedAt, salesSuspendedNote } from './VerifiedNote';

type Row = {
  id: string;
  name: string;
  price: string;
  priceNote: string | null;
  detailHref: string | null;
  // 広告リンクがあるプランだけ申込ボタンを出す
  cta: { href: string; label: string; note: string | null; impression: string | null } | null;
  suspended: string | null;
  verifiedAt: string;
};

// 記事中の表記ゆれ → プランID。料金は必ずデータ側（plans.json / kaisen-plans.json）から出す
const KAISEN_ALIASES: Record<string, string[]> = {
  docomo_hikari: ['ドコモ光'],
  softbank_hikari: ['ソフトバンク光'],
  au_hikari: ['auひかり'],
  nuro_hikari: ['NURO光'],
  rakuten_hikari: ['楽天ひかり'],
  gmobb_hikari: ['GMOとくとくBB光'],
  biglobe_hikari: ['ビッグローブ光', 'BIGLOBE光'],
  otegaru_hikari: ['おてがる光'],
  sonet_hikari: ['So-net光'],
  docomo_home5g: ['home 5G', 'home5G'],
  softbank_air: ['ソフトバンクエアー'],
  wimax_home: ['WiMAX'],
};
const MOBILE_ALIASES: Record<string, string[]> = {
  docomo_max: ['ドコモ MAX', 'ドコモMAX'],
  docomo_mini_4gb: ['ドコモ mini', 'ドコモmini'],
  ahamo_30gb: ['ahamo'],
  povo_3gb: ['povo'],
  linemo_best_3gb: ['LINEMO'],
  uq_komikomi_value: ['UQモバイル', 'UQ mobile'],
  ymobile_simple3_s: ['ワイモバイル', 'Y!mobile'],
  rakuten_saikyo: ['楽天モバイル', 'Rakuten最強'],
  iijmio_5gb: ['IIJmio'],
  mineo_mypita_15gb: ['mineo'],
  nichitsu_minna_20gb: ['日本通信'],
  aeon_saiteki_3gb: ['イオンモバイル'],
};

const MAX_ROWS = 4;
// 記事にプラン名が出てこない場合に表示するプラン
const DEFAULT_KAISEN = ['gmobb_hikari', 'docomo_hikari', 'docomo_home5g'];
const DEFAULT_MOBILE = ['ahamo_30gb', 'linemo_best_3gb', 'nichitsu_minna_20gb'];

export function isKaisenPost(slug: string): boolean {
  return /hikari|home-router|home-5g|internet|kaisen|ipv6|router|wifi-trouble/.test(slug);
}

function pickIds(aliases: Record<string, string[]>, title: string, content: string): string[] {
  const count = (text: string, word: string) => text.split(word).length - 1;
  return Object.entries(aliases)
    .map(([id, words]) => ({
      id,
      // タイトルに出るプランを最優先し、残りは本文での登場回数順
      score: words.reduce((s, w) => s + count(title, w) * 1000 + count(content, w), 0),
    }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX_ROWS)
    .map(x => x.id);
}

function kaisenRow(id: string): Row | null {
  const p = kaisenPlans.find(x => x.id === id);
  if (!p) return null;
  const suspended = salesSuspendedNote(p);
  const { label, note } = getKaisenCta(id);
  return {
    id,
    name: p.name,
    price: p.monthly_cost_house === p.monthly_cost_mansion
      ? `${p.monthly_cost_house.toLocaleString()}円/月`
      : `戸建て ${p.monthly_cost_house.toLocaleString()}円・マンション ${p.monthly_cost_mansion.toLocaleString()}円/月`,
    priceNote: p.price_note ?? null,
    detailHref: id in kaisenContents ? `/kaisen/${id}` : null,
    cta: isKaisenAffiliate(id) && !suspended
      ? { href: getKaisenLink(id), label, note, impression: getKaisenImpression(id) }
      : null,
    suspended,
    verifiedAt: p.verified_at,
  };
}

function mobileRow(id: string): Row | null {
  const p = mobilePlans.find(x => x.id === id);
  if (!p) return null;
  return {
    id,
    name: p.plan_name,
    price: `${p.monthly_cost.toLocaleString()}円/月`,
    priceNote: null,
    detailHref: `/carrier/${id}`,
    cta: isAffiliate(id)
      ? { href: getLink(id), label: '公式サイトへ', note: null, impression: getImpression(id) }
      : null,
    suspended: null,
    verifiedAt: p.verified_at,
  };
}

export function BlogPlanBox({ slug, title, content }: { slug: string; title: string; content: string }) {
  const kaisen = isKaisenPost(slug);
  const picked = pickIds(kaisen ? KAISEN_ALIASES : MOBILE_ALIASES, title, content);
  const rows = (picked.length > 0 ? picked : kaisen ? DEFAULT_KAISEN : DEFAULT_MOBILE)
    .map(kaisen ? kaisenRow : mobileRow)
    .filter((r): r is Row => r !== null);
  if (rows.length === 0) return null;

  return (
    <section id="latest-prices" style={{
      marginTop: 40, padding: '20px 18px',
      background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 10,
    }}>
      <h2 style={{ fontSize: 18, fontWeight: 800, margin: '0 0 6px', color: 'var(--text-main)' }}>
        関連プランの最新料金
      </h2>
      <p style={{ fontSize: 12, lineHeight: 1.7, color: 'var(--text-muted)', margin: '0 0 14px' }}>
        本文と金額が異なる場合は、こちらが新しい情報です。「PR」のボタンは広告リンクです。
      </p>
      <div style={{ display: 'grid', gap: 10 }}>
        {rows.map(r => {
          const verified = formatVerifiedAt(r.verifiedAt);
          return (
            <div key={r.id} style={{
              position: 'relative', padding: '14px 14px',
              border: '1px solid var(--border)', borderRadius: 10,
            }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-main)' }}>{r.name}</div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--accent)', margin: '2px 0' }}>{r.price}</div>
              {r.priceNote && (
                <div style={{ fontSize: 12, lineHeight: 1.6, color: 'var(--text-sub)' }}>{r.priceNote}</div>
              )}
              {verified && (
                <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>料金確認日：{verified}</div>
              )}
              {r.suspended && (
                <div style={{ fontSize: 12, color: '#92400e', marginTop: 4 }}>⚠ {r.suspended}</div>
              )}
              {(r.detailHref || r.cta) && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
                  {r.detailHref && (
                    <Link href={r.detailHref} style={{
                      flex: '1 1 140px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      minHeight: 44, borderRadius: 8, border: '1px solid var(--border)',
                      fontSize: 13, fontWeight: 600, textDecoration: 'none', color: 'var(--text-sub)',
                    }}>
                      メリット・デメリット
                    </Link>
                  )}
                  {r.cta && (
                    <TrackedLink
                      href={r.cta.href}
                      target="_blank"
                      rel="nofollow noopener sponsored"
                      event="outbound_cta_click"
                      params={{ plan_id: r.id, page_type: 'blog', blog_slug: slug, is_affiliate: true }}
                      style={{
                        flex: '1 1 140px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        minHeight: 44, padding: '0 10px', borderRadius: 8, background: 'var(--accent)',
                        fontSize: 13, fontWeight: 700, textDecoration: 'none', color: '#fff',
                      }}
                    >
                      {r.cta.label} →（PR）
                    </TrackedLink>
                  )}
                </div>
              )}
              {r.cta?.note && (
                <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '8px 0 0' }}>{r.cta.note}</p>
              )}
              {r.cta?.impression && (
                <img src={r.cta.impression} width={1} height={1} alt="" style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }} />
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
