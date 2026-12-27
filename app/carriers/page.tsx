import type { Metadata } from 'next';
import Link from 'next/link';
import plans from '@/data/plans.json';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { Breadcrumb } from '../components/Breadcrumb';
import { TrackedLink } from '../components/TrackedLink';
import { VerifiedNote, oldestVerifiedAt } from '../components/VerifiedNote';
import { SwitchMap } from '../components/SwitchMap';
import { getLink, getImpression, getMobileCta, isAffiliate } from '@/data/affiliateLinks';

// 全プランの料金確認が済んでいるときだけ「最新」を付ける
const verifiedAt = oldestVerifiedAt(plans);
const fresh = verifiedAt ? `【${verifiedAt.slice(0, 4)}年最新】` : '';
const pageTitle = `スマホ料金プラン比較一覧｜全${plans.length}プランの料金・特徴まとめ${fresh}`;

export const metadata: Metadata = {
  title: pageTitle,
  description: 'ドコモ・au・ソフトバンク・ahamo・LINEMO・格安SIMなど全20プランの月額料金・データ容量・メリット・デメリットを一覧で比較。あなたに合うプランが見つかります。',
  alternates: { canonical: 'https://smaplan.com/carriers' },
  openGraph: {
    title: pageTitle,
    description: '全20プランの月額料金・データ容量・メリット・デメリットを一覧で比較。',
    url: 'https://smaplan.com/carriers',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: pageTitle,
    description: '全20プランの月額料金・データ容量・メリット・デメリットを一覧で比較。',
    images: ['/og-image.png'],
  },
};

const GROUP_ORDER = ['ドコモ', 'au', 'ソフトバンク', '楽天モバイル'] as const;

function groupPlans(plans: typeof import('@/data/plans.json')) {
  const map = new Map<string, typeof plans>();
  for (const p of plans) {
    const key = p.carrier_parent.startsWith('MVNO') ? 'MVNO' : p.carrier_parent;
    const arr = map.get(key) ?? [];
    arr.push(p);
    map.set(key, arr);
  }
  const ordered: Array<[string, typeof plans]> = [];
  for (const g of GROUP_ORDER) {
    if (map.has(g)) {
      ordered.push([g, map.get(g)!]);
      map.delete(g);
    }
  }
  if (map.has('MVNO')) {
    ordered.push(['MVNO（格安SIM）', map.get('MVNO')!]);
    map.delete('MVNO');
  }
  for (const [k, v] of map) ordered.push([k, v]);
  return ordered;
}

export default function CarriersIndexPage() {
  const groups = groupPlans(plans);
  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'スマホ料金プラン一覧',
    numberOfItems: plans.length,
    itemListElement: plans.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      url: `https://smaplan.com/carrier/${p.id}`,
      name: p.plan_name,
    })),
  };
  return (
    <>
      <SiteHeader />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 20px 40px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListLd) }}
      />
      <Breadcrumb items={[
        { label: 'ホーム', href: '/' },
        { label: 'プラン一覧' },
      ]} />

      <h1 style={{
        fontSize: 26, fontWeight: 800, lineHeight: 1.4,
        margin: '0 0 8px', color: 'var(--text-main)',
      }}>
        スマホ料金プラン一覧
      </h1>
      <p style={{
        fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.7,
        margin: '0 0 20px',
      }}>
        主要20プランのメリット・デメリットを中立的にまとめています。<br />
        迷ったら<Link href="/smaho" style={{ color: 'var(--accent)', fontWeight: 700 }}>10問のAI診断</Link>で自分に合うプランを見つけてください。
      </p>
      <VerifiedNote verifiedAt={verifiedAt} style={{ marginTop: -8 }} />

      <section style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 4px', color: 'var(--text-main)' }}>
          今のスマホから乗り換えるなら
        </h2>
        <SwitchMap pageType="carriers" />
        <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '8px 0 0' }}>割引前の月額です。同じ回線のまま、料金の安いブランドへ移る組み合わせです。</p>
      </section>
      <section style={{ marginBottom: 28 }}>
        <h2 style={{ fontSize: 15, fontWeight: 700, margin: '0 0 10px', color: 'var(--text-main)' }}>
          データ容量から最安を探す
        </h2>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {[
            { slug: '3gb', label: '3GB' },
            { slug: '5gb', label: '5GB' },
            { slug: '10gb', label: '10GB' },
            { slug: '20gb', label: '20GB' },
            { slug: '30gb', label: '30GB' },
            { slug: '50gb', label: '50GB以上' },
            { slug: 'unlimited', label: '無制限' },
          ].map((t) => (
            <Link
              key={t.slug}
              href={`/smaho/data/${t.slug}`}
              style={{
                padding: '8px 14px', background: 'var(--bg-card)',
                border: '2px solid var(--text-main)', borderRadius: 8,
                fontSize: 14, fontWeight: 700, textDecoration: 'none', color: 'var(--text-main)',
              }}
            >
              {t.label}の最安 →
            </Link>
          ))}
        </div>
      </section>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
        {groups.map(([groupName, groupPlans]) => (
          <section key={groupName}>
            <h2 style={{
              fontSize: 18, fontWeight: 700, margin: '0 0 12px',
              color: 'var(--text-main)',
            }}>
              {groupName}
            </h2>
            <div style={{ display: 'grid', gap: 10 }}>
              {groupPlans.map(p => {
                const dataLabel = p.data_gb === 999 ? '無制限' : `${p.data_gb}GB`;
                const affiliate = isAffiliate(p.affiliate_key);
                const impressionSrc = getImpression(p.affiliate_key);
                return (
                  <div
                    key={p.id}
                    style={{
                      position: 'relative', padding: '14px 16px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)', borderRadius: 10,
                    }}
                  >
                  <Link
                    href={`/carrier/${p.id}`}
                    style={{ display: 'block', textDecoration: 'none', color: 'var(--text-main)' }}
                  >
                    <div style={{
                      display: 'flex', justifyContent: 'space-between',
                      alignItems: 'flex-start', gap: 12, marginBottom: 6,
                    }}>
                      <div>
                        <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>
                          {p.carrier}
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>
                          {p.plan_name}
                        </div>
                      </div>
                      <div style={{
                        textAlign: 'right', flexShrink: 0,
                      }}>
                        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                          {p.monthly_cost.toLocaleString()}
                          <span style={{ fontSize: 11, fontWeight: 600, marginLeft: 3, letterSpacing: 0 }}>円/月</span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--text-sub)' }}>
                          {dataLabel}
                        </div>
                      </div>
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-sub)', lineHeight: 1.5 }}>
                      {p.target}
                    </div>
                  </Link>
                  <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                    <Link
                      href={`/carrier/${p.id}`}
                      style={{
                        flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        minHeight: 40, borderRadius: 8, border: '1px solid var(--border)',
                        fontSize: 13, fontWeight: 600, textDecoration: 'none', color: 'var(--text-sub)',
                      }}
                    >
                      メリット・デメリット
                    </Link>
                  {/* ボタンは全プラン同じ見た目で出し、広告リンクだけ（PR）を付ける */}
                    <TrackedLink
                      href={getLink(p.affiliate_key)}
                      target="_blank"
                      rel={affiliate ? 'nofollow noopener sponsored' : 'noopener'}
                      event="outbound_cta_click"
                      params={{ plan_id: p.id, page_type: 'carriers', is_affiliate: affiliate }}
                      style={{
                        flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        minHeight: 40, borderRadius: 8, background: 'var(--accent)',
                        fontSize: 13, fontWeight: 700, textDecoration: 'none', color: '#fff',
                      }}
                    >
                      {getMobileCta(p.affiliate_key).label} →{affiliate && '（PR）'}
                    </TrackedLink>
                  </div>
                  {getMobileCta(p.affiliate_key).note && (
                    <p style={{ fontSize: 11, lineHeight: 1.6, color: 'var(--text-muted)', margin: '8px 0 0' }}>
                      {getMobileCta(p.affiliate_key).note}
                    </p>
                  )}
                  {impressionSrc && (
                    <img src={impressionSrc} width={1} height={1} alt="" style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }} />
                  )}
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Link
          href="/smaho"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            padding: '14px 32px', minHeight: 52,
            background: 'var(--accent)', color: '#fff',
            borderRadius: 10, textDecoration: 'none',
            fontSize: 16, fontWeight: 700,
          }}
        >
          AI診断を試す →
        </Link>
      </div>
      </main>
      <SiteFooter />
    </>
  );
}
