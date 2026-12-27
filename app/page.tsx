import type { Metadata } from 'next';
import Link from 'next/link';
import { HeroCut } from './components/HeroCut';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { Yen } from './components/Yen';
import { Reveal } from './components/Reveal';
import { TrackedNextLink } from './components/TrackedLink';
import { formatVerifiedAt, oldestVerifiedAt, salesSuspendedNote } from './components/VerifiedNote';
import { DATA_TIERS, rankedPlans } from '@/lib/dataTiers';
import plans from '@/data/plans.json';
import kaisenPlans from '@/data/kaisen-plans.json';
import kaisenContents from '@/data/kaisen-contents.json';
import { HIKARI_ROWS } from '@/data/hikariRecommend';
import { BrandBadge } from './components/BrandBadge';
import { FeatureIcon } from './components/HikariVisuals';
import { SwitchMap } from './components/SwitchMap';
import s from './home.module.css';

const COUNT_LABEL = `スマホ${plans.length}プランとネット回線${kaisenPlans.length}サービス`;

export const metadata: Metadata = {
  title: 'スマートプラン｜スマホ料金・ネット回線をAIが無料診断【2026年】',
  description:
    `スマホ料金もネット回線も、10問の質問に答えるだけでAIが最適プランを診断。${COUNT_LABEL}から年間いくら節約できるかわかります。完全無料・登録不要・約1分で結果表示。`,
  openGraph: {
    title: 'スマートプラン｜スマホ料金・ネット回線をAIが無料診断【2026年】',
    description:
      `10問でAIが最適なスマホ・ネット回線プランを診断。${COUNT_LABEL}から年間の節約額がわかります。`,
    url: 'https://smaplan.com',
    siteName: 'スマートプラン',
    locale: 'ja_JP',
    type: 'website',
    images: [
      { url: '/og-image.png', width: 1200, height: 630, alt: 'スマートプラン' },
    ],
  },
};

const HOME_FAQ = [
  {
    question: '本当に無料で使えますか？',
    answer:
      'はい、診断・比較ページともに完全無料で、会員登録も不要です。本サイトは紹介先サービスへのお申し込みに応じて事業者から受け取るアフィリエイト報酬で運営しており、利用者の皆さまが支払う料金には影響しません。',
  },
  {
    question: 'どんなプランを比較していますか？',
    answer: `スマホはドコモ・au・ソフトバンク・楽天モバイルの各ブランドと格安SIMの${plans.length}プラン、ネット回線は光回線・ホームルーター・モバイルWiFiの${kaisenPlans.length}サービスを比較対象にしています。`,
  },
  {
    question: '掲載している料金はいつ時点の情報ですか？',
    answer:
      '各事業者の公式サイトで公開されている情報をもとに、定期的に確認・更新しています。確認済みのページには「料金確認日」を表示しています。料金やキャンペーンは変更されることがあるため、お申し込み前に必ず公式サイトでご確認ください。',
  },
  {
    question: 'おすすめの順位は広告で決まっていますか？',
    answer:
      'いいえ。診断結果は回答内容と料金・データ容量・通話条件などをもとに選んでおり、容量別ランキングは月額料金の安い順です。アフィリエイト報酬の有無で順位を変えることはありません。',
  },
  {
    question: 'スマホとネット回線はセットにした方が安くなりますか？',
    answer:
      'ドコモ光とドコモ、auひかりとau／UQ mobile、ソフトバンク光とソフトバンク／Y!mobileのように、同じ系列のスマホと光回線を組み合わせるとスマホ料金が割引になる「セット割」があります。家族で同じキャリアを使っている場合は特に効果が大きくなります。',
  },
  {
    question: '個人情報の入力は必要ですか？',
    answer: '不要です。氏名・電話番号・メールアドレスなどの個人情報を入力することはありません。',
  },
];

const homeFaqJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: HOME_FAQ.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: 'スマートプラン',
  url: 'https://smaplan.com',
  description: 'AIがあなたのスマホ料金・インターネット回線を診断。最適なプランを提案します。',
  publisher: { '@type': 'Organization', name: 'スマートプラン' },
};


// 大きく見せる3つの容量帯。残りはボタンで各ランキングへ
const PICK_SLUGS = ['3gb', '20gb', 'unlimited'];
const picks = DATA_TIERS.filter(t => PICK_SLUGS.includes(t.slug)).map(tier => ({ tier, best: rankedPlans(tier)[0] }));
const otherTiers = DATA_TIERS.filter(t => !PICK_SLUGS.includes(t.slug));

// 期間限定の割引料金（price_note）・受付停止中・料金未確認の回線は、最安の表示に使わない
const rankableLines = kaisenPlans.filter(p => p.verified_at && !p.price_note && !salesSuspendedNote(p));
const hikari = rankableLines.filter(p => p.type === 'hikari');
const HOME_TYPES = [
  { id: 'house', label: '戸建て', cost: Math.min(...hikari.map(p => p.monthly_cost_house)) },
  { id: 'mansion', label: 'マンション', cost: Math.min(...hikari.map(p => p.monthly_cost_mansion)) },
  { id: 'router', label: '工事なし', cost: Math.min(...rankableLines.filter(p => p.type === 'home_router').map(p => p.monthly_cost_house)) },
] as const;

// 同じブランドの容量違いは1つにまとめ、代表プランのページへ
const brands = plans
  .map(p => ({ id: p.id, name: p.carrier.replace(/（.*/, '') }))
  .filter((b, i, all) => all.findIndex(x => x.name === b.name) === i);
// 比較対象の回線をすべて出す（件数の表記とそろえる）。リンクは実ページがあるものだけ（404防止）。
// 詳細ページがなくても光回線おすすめページに載っている回線は、その行へ送る
const hikariRowIds = new Set(HIKARI_ROWS.map(r => r.id));
const lines = kaisenPlans.map(p => ({
  id: p.id,
  name: p.name,
  href: p.id in kaisenContents ? `/kaisen/${p.id}` : hikariRowIds.has(p.id) ? `/hikari#${p.id}` : null,
}));

function HomeIcon({ type }: { type: (typeof HOME_TYPES)[number]['id'] }) {
  return (
    <svg viewBox="0 0 120 100" aria-hidden="true">
      {type === 'house' && (
        <>
          <path d="M22 48h76v46H22z" fill="#fff" /><path d="M74 48h24v46H74z" fill="#d5d9e0" />
          <path d="M60 8l52 42H8z" fill="var(--shu)" /><path d="M60 8l52 42H84z" fill="var(--shu-dark)" />
          <path d="M34 62h20v32H34z" fill="var(--ink)" /><path d="M64 60h22v17H64z" fill="var(--ki)" />
        </>
      )}
      {type === 'mansion' && (
        <>
          <path d="M28 6h64v88H28z" fill="#fff" /><path d="M76 6h16v88H76z" fill="#d5d9e0" />
          {[16, 36, 56].flatMap(y => [37, 57, 77].map(x => (
            <path key={`${x}-${y}`} d={`M${x} ${y}h10v12h-10z`} fill={(x + y) % 3 === 0 ? 'var(--shu)' : 'var(--ki)'} />
          )))}
          <path d="M51 76h18v18H51z" fill="var(--ink)" />
        </>
      )}
      {type === 'router' && (
        <>
          <path d="M30 34a42 42 0 0160 0M42 46a25 25 0 0136 0" fill="none" stroke="var(--ki)" strokeWidth="8" strokeLinecap="round" />
          <rect x="42" y="52" width="36" height="42" rx="8" fill="#fff" /><path d="M64 52h6a8 8 0 018 8v26a8 8 0 01-8 8h-6z" fill="#d5d9e0" />
          <circle cx="53" cy="82" r="4" fill="var(--shu)" />
        </>
      )}
    </svg>
  );
}

export default function PortalPage() {
  const verified = formatVerifiedAt(oldestVerifiedAt(plans));
  const linesVerified = formatVerifiedAt(oldestVerifiedAt(rankableLines));

  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd) }} />
      <SiteHeader />

      <main>
        <section className={s.hero}>
          <div className={s.heroInner}>
            <h1 className={s.srOnly}>スマホ代、ばっさり。スマホ料金とネット回線の比較・無料診断</h1>
            <HeroCut />
            <div className={s.ctas} id="service">
              <TrackedNextLink href="/smaho" className={`${s.btn} ${s.heroMain}`} event="home_cta_click" params={{ cta: 'smaho', position: 'hero' }}>
                10問で無料診断<span aria-hidden="true">→</span>
              </TrackedNextLink>
              <a href="#price" className={`${s.btn} ${s.heroSub}`}>最安を見る<span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </section>

        <section className={s.section} id="start">
          <div className={s.wrap}>
            <h2 className={s.h2s}>何を見直しますか？</h2>
            <div className={s.doors}>
              <TrackedNextLink href="#price" className={s.door} event="home_cta_click" params={{ cta: 'door_smaho', position: 'doors' }}>
                <FeatureIcon type="phone" />
                <span><b>スマホ代を下げたい</b><small>容量別の最安と、今のスマホからの乗り換え先</small></span>
                <span className={s.doorArrow} aria-hidden="true">↓</span>
              </TrackedNextLink>
              <TrackedNextLink href="#kaisen" className={s.door} event="home_cta_click" params={{ cta: 'door_hikari', position: 'doors' }}>
                <FeatureIcon type="wifi" />
                <span><b>光回線を選びたい</b><small>スマホのセット割で選ぶ光回線と、実質月額の比較</small></span>
                <span className={s.doorArrow} aria-hidden="true">↓</span>
              </TrackedNextLink>
            </div>
          </div>
        </section>

        <section className={s.section} id="price">
          <div className={s.wrap}>
            <p className={s.area}>スマホ代を下げる</p>
            <h2>いちばん安いのは？</h2>
            <Reveal className={s.picks}>
              {picks.map(({ tier, best }) => (
                <TrackedNextLink key={tier.slug} href={`/smaho/data/${tier.slug}`} className={s.pick} event="home_tier_click" params={{ tier: tier.slug }}>
                  <span className={s.pickGb}>{tier.slug === 'unlimited' ? '使い放題' : tier.label}</span>
                  <span className={s.pickPrice}><Yen value={best.monthly_cost} /><small>円/月</small></span>
                  <span className={s.pickName}>{best.carrier}</span>
                </TrackedNextLink>
              ))}
            </Reveal>
            <div className={s.chips}>
              {otherTiers.map(t => (
                <TrackedNextLink key={t.slug} href={`/smaho/data/${t.slug}`} event="home_tier_click" params={{ tier: t.slug }}>{t.label}</TrackedNextLink>
              ))}
            </div>
            <Link href="/carriers" className={`${s.btn} ${s.wide}`}>全{plans.length}プランを見る</Link>
            <p className={s.note}>割引前の月額。広告の有無で順位は変えていません。{verified && `料金確認日：${verified}`}</p>
          </div>
        </section>

        <section className={s.section} id="switch">
          <div className={s.wrap}>
            <h2 className={s.h2s}>今のスマホから乗り換えるなら</h2>
            <SwitchMap pageType="home" />
            <p className={s.note}>割引前の月額です。同じ回線のまま、料金の安いブランドへ移る組み合わせを載せています。</p>
          </div>
        </section>

        <section className={s.section} id="plans">
          <div className={s.wrap}>
            <h2 className={s.h2s}>スマホを名前で選ぶ</h2>
            <div className={s.names}>
              {brands.map(b => <Link key={b.id} href={`/carrier/${b.id}`}><BrandBadge name={b.name} /></Link>)}
            </div>
          </div>
        </section>

        <section className={s.section} id="kaisen">
          <div className={s.wrap}>
            <div className={s.net}>
              <div className={s.netText}>
                <p className={s.area}>光回線・家のネットを選ぶ</p>
                <h2>家のネットも、ばっさり。</h2>
                <TrackedNextLink href="/kaisen" className={`${s.btn} ${s.yellow}`} event="home_cta_click" params={{ cta: 'kaisen', position: 'net' }}>
                  回線を無料診断
                </TrackedNextLink>
              </div>
              <Reveal className={s.homes}>
                {HOME_TYPES.map(h => (
                  <div key={h.id} className={s.homeType}>
                    <HomeIcon type={h.id} />
                    <b>{h.label}</b>
                    <strong><Yen value={h.cost} /><small>円〜</small></strong>
                  </div>
                ))}
              </Reveal>
            </div>
            {linesVerified && <p className={s.note}>割引前の月額の最安。工事費や端末代は含みません。料金確認日：{linesVerified}</p>}
          </div>
        </section>

        <section className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2s}>回線を名前で選ぶ（全{lines.length}サービス）</h2>
            <div className={s.names}>
              {lines.map(p => (p.href
                ? <Link key={p.id} href={p.href}><BrandBadge name={p.name} /></Link>
                : <span key={p.id}><BrandBadge name={p.name} /></span>))}
            </div>
            <Link href="/hikari" className={`${s.btn} ${s.wide}`}>光回線のおすすめを比べる</Link>
          </div>
        </section>

        <section className={`${s.section} ${s.last}`} id="faq">
          <div className={s.wrap}>
            <h2 className={s.h2s}>よくある質問</h2>
            <div className={s.faq}>
              {HOME_FAQ.map(item => (
                <details key={item.question}>
                  <summary><span>{item.question}</span></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
