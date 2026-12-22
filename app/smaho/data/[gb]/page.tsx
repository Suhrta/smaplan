import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DATA_TIERS, rankedPlans, type MobilePlan } from '@/lib/dataTiers';
import { SiteHeader } from '../../../components/SiteHeader';
import { SiteFooter } from '../../../components/SiteFooter';
import { Breadcrumb } from '../../../components/Breadcrumb';
import { TrackedNextLink } from '../../../components/TrackedLink';
import { VerifiedNote, oldestVerifiedAt } from '../../../components/VerifiedNote';
import { Reveal } from '../../../components/Reveal';

type Plan = MobilePlan;

// データ容量帯ごとの「最安」ランキングページ。
// 検索意図: 「20GB 最安」「3GB 格安SIM」「無制限 スマホ 安い」など
// 「最新」表記は掲載プランの料金確認が済んでいるときだけ付ける
function freshLabel(items: Plan[]): string {
  const v = oldestVerifiedAt(items);
  return v ? `【${v.slice(0, 4)}年最新】` : '';
}

export const dynamicParams = false;

export function generateStaticParams() {
  return DATA_TIERS.map((t) => ({ gb: t.slug }));
}

function findTier(slug: string) {
  return DATA_TIERS.find((t) => t.slug === slug);
}

export async function generateMetadata(
  { params }: { params: Promise<{ gb: string }> },
): Promise<Metadata> {
  const { gb } = await params;
  const tier = findTier(gb);
  if (!tier) return {};
  const ranked = rankedPlans(tier);
  const cheapest = ranked[0];
  const title = `${tier.label}のスマホ料金 最安比較ランキング${freshLabel(ranked) || ' '}| スマートプラン`;
  const description = cheapest
    ? `${tier.label}でおすすめのスマホ料金プランを安い順に比較。最安は${cheapest.carrier}の月${cheapest.monthly_cost.toLocaleString()}円。${ranked.length}プランの料金・特徴を中立的にまとめました。`
    : `${tier.label}のスマホ料金プランを安い順に比較。`;
  return {
    title,
    description,
    alternates: { canonical: `https://smaplan.com/smaho/data/${tier.slug}` },
    openGraph: {
      title,
      description,
      url: `https://smaplan.com/smaho/data/${tier.slug}`,
      type: 'website',
      images: [{ url: '/og-image.png', width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['/og-image.png'],
    },
  };
}

export default async function DataTierPage({
  params,
}: {
  params: Promise<{ gb: string }>;
}) {
  const { gb } = await params;
  const tier = findTier(gb);
  if (!tier) notFound();
  const ranked = rankedPlans(tier);
  const minCost = ranked[0]?.monthly_cost ?? 0;
  const maxDiff = Math.max(1, ...ranked.map(p => p.monthly_cost - minCost));
  const others = DATA_TIERS.filter((t) => t.slug !== tier.slug);

  const itemListLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${tier.label}のスマホ料金 最安ランキング`,
    numberOfItems: ranked.length,
    itemListElement: ranked.map((p, i) => ({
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
          { label: 'プラン一覧', href: '/carriers' },
          { label: `${tier.label}で比較` },
        ]} />

        <h1 style={{
          fontSize: 26, fontWeight: 800, lineHeight: 1.4,
          margin: '0 0 8px', color: 'var(--text-main)',
        }}>
          {tier.label}のスマホ料金 最安比較ランキング{freshLabel(ranked)}
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.7, margin: '0 0 24px' }}>
          {tier.heading}で使えるスマホ料金プランを、月額料金の安い順に{ranked.length}件まとめました。
          順位は割引なしの通常料金で比較し、家族割・セット割などで安くなるプランは条件と割引後の料金を併記しています。迷ったら
          <Link href="/smaho" style={{ color: 'var(--accent)', fontWeight: 700 }}>10問のAI診断</Link>
          で自分に最適なプランを確認できます。
        </p>
        <VerifiedNote verifiedAt={oldestVerifiedAt(ranked)} style={{ marginTop: -12 }} />

        <div style={{ display: 'grid', gap: 10 }}>
          {ranked.map((p, i) => {
            const dataLabel = p.data_gb === 999 ? '無制限' : `${p.data_gb}GB`;
            const diff = p.monthly_cost - minCost;
            return (
              <Reveal key={p.id}>
              <TrackedNextLink
                href={`/carrier/${p.id}`}
                event="select_plan"
                params={{ plan_id: p.id, page_type: 'data_tier', tier: tier.slug, rank: i + 1 }}
                style={{
                  display: 'block', padding: '14px 16px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)', borderRadius: 10,
                  textDecoration: 'none', color: 'var(--text-main)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <span style={{
                      flexShrink: 0, width: 24, height: 24, borderRadius: '50%',
                      background: i < 3 ? 'var(--accent)' : 'var(--border)',
                      color: i < 3 ? '#fff' : 'var(--text-sub)',
                      fontSize: 13, fontWeight: 800,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    }}>{i + 1}</span>
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 2 }}>{p.carrier}</div>
                      <div style={{ fontSize: 15, fontWeight: 700 }}>{p.plan_name}</div>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-main)', letterSpacing: '-0.02em' }}>
                      {p.monthly_cost.toLocaleString()}
                      <span style={{ fontSize: 11, fontWeight: 600, marginLeft: 3, letterSpacing: 0 }}>円/月</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-sub)' }}>{dataLabel}</div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '2px 0 8px' }}>
                  <div aria-hidden="true" style={{ flex: 1, height: 6, borderRadius: 3, background: diff > 0 ? 'var(--border)' : 'transparent', overflow: 'hidden' }}>
                    {diff > 0 && (
                      <div className="rv-bar" style={{ width: `${Math.max(4, (diff / maxDiff) * 100)}%`, height: '100%', borderRadius: 3, background: 'var(--accent)' }} />
                    )}
                  </div>
                  <span style={{ flexShrink: 0, fontSize: 11, fontWeight: 700, color: diff > 0 ? 'var(--text-sub)' : 'var(--accent)', fontVariantNumeric: 'tabular-nums' }}>
                    {diff > 0 ? `1位より +${diff.toLocaleString()}円/月` : 'いちばん安い'}
                  </span>
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-sub)', lineHeight: 1.5 }}>{p.target}</div>
                {p.monthly_cost_min_with_discounts && (
                  <div style={{ fontSize: 11, color: 'var(--text-sub)', lineHeight: 1.6, marginTop: 6, paddingTop: 6, borderTop: '1px dashed var(--border)' }}>
                    <strong style={{ color: 'var(--text-main)' }}>条件付き最安 {p.monthly_cost_min_with_discounts.toLocaleString()}円/月</strong>
                    ：{p.discount_conditions}（他サービスの料金は別途）
                  </div>
                )}
              </TrackedNextLink>
              </Reveal>
            );
          })}
        </div>

        {ranked.length === 0 && (
          <p style={{ fontSize: 14, color: 'var(--text-sub)' }}>
            該当するプランが見つかりませんでした。<Link href="/carriers" style={{ color: 'var(--accent)' }}>プラン一覧</Link>をご覧ください。
          </p>
        )}

        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, margin: '0 0 12px', color: 'var(--text-main)', }}>
            他のデータ容量で探す
          </h2>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {others.map((t) => (
              <Link
                key={t.slug}
                href={`/smaho/data/${t.slug}`}
                style={{
                  padding: '8px 14px', background: 'var(--bg-card)',
                  border: '1px solid var(--border)', borderRadius: 8,
                  fontSize: 13, textDecoration: 'none', color: 'var(--text-main)',
                }}
              >
                {t.label}
              </Link>
            ))}
          </div>
        </section>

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
            AI診断で自分に合うプランを探す →
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
