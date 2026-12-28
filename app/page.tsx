import type { Metadata } from 'next';
import Link from 'next/link';
import { HomeTabs } from './components/HomeTabs';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { Yen } from './components/Yen';
import { Reveal } from './components/Reveal';
import { TrackedNextLink } from './components/TrackedLink';
import { formatVerifiedAt, oldestVerifiedAt } from './components/VerifiedNote';
import { DATA_TIERS, rankedPlans } from '@/lib/dataTiers';
import plans from '@/data/plans.json';
import kaisenPlans from '@/data/kaisen-plans.json';
import kaisenContents from '@/data/kaisen-contents.json';
import { HIKARI_ROWS } from '@/data/hikariRecommend';
import { BrandBadge } from './components/BrandBadge';
import { CarrierMap, FeatureMap } from './components/HikariVisuals';
import { SwitchMap } from './components/SwitchMap';
import s from './home.module.css';

// ブランド数（同じブランドの容量違いは1つと数える）。プラン数とは違うので、表示では両方を書く
const BRAND_COUNT = new Set(plans.map(p => p.carrier.replace(/（.*/, ''))).size;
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
    answer: `スマホはドコモ・au・ソフトバンク・楽天モバイルの各ブランドと格安SIMの${BRAND_COUNT}ブランド・全${plans.length}プラン（1ブランドに複数プランあり）、ネット回線は光回線・ホームルーター・モバイルWiFiの${kaisenPlans.length}サービスを比較対象にしています。`,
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

export default function PortalPage() {
  const verified = formatVerifiedAt(oldestVerifiedAt(plans));

  const smahoPanel = (
    <>
      <section className={s.section} id="switch">
        <div className={s.wrap}>
          <h2 className={s.h2s}>今のスマホ会社から、安いスマホプランへ</h2>
          <SwitchMap pageType="home" />
          <p className={s.note}>割引前の月額です。同じ回線のまま、料金の安いブランドへ移る組み合わせを載せています。</p>
        </div>
      </section>

      <section className={s.section} id="price">
        <div className={s.wrap}>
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

      <section className={s.section} id="plans">
        <div className={s.wrap}>
          <h2 className={s.h2s}>各スマホ回線を見てみる</h2>
          <div className={s.names}>
            {brands.map(b => <Link key={b.id} href={`/carrier/${b.id}`}><BrandBadge name={b.name} /></Link>)}
          </div>
        </div>
      </section>
    </>
  );

  const netPanel = (
    <>
      <section className={s.section} id="net-features">
        <div className={s.wrap}>
          <h2 className={s.h2s}>特徴で見る光回線</h2>
          <FeatureMap hrefBase="/hikari" />
          <p className={s.note}>社名を押すと、光回線おすすめページのその回線の申し込み先へ移動します。</p>
        </div>
      </section>

      <section className={s.section} id="net-carrier">
        <div className={s.wrap}>
          <h2 className={s.h2s}>使っているスマホに合う光回線</h2>
          <CarrierMap pageType="home" hrefBase="/hikari" />
          <p className={s.note}>セット割の額はスマホの料金プランで変わります。（PR）は広告リンクです。</p>
        </div>
      </section>

      <section className={s.section} id="lines">
        <div className={s.wrap}>
          <h2 className={s.h2s}>各光回線を見てみる</h2>
          <div className={s.names}>
            {lines.map(p => (p.href
              ? <Link key={p.id} href={p.href}><BrandBadge name={p.name} /></Link>
              : <span key={p.id}><BrandBadge name={p.name} /></span>))}
          </div>
          <Link href="/hikari" className={`${s.btn} ${s.wide}`}>光回線のおすすめを比べる</Link>
        </div>
      </section>
    </>
  );

  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(homeFaqJsonLd) }} />
      <SiteHeader />

      <main>
        <h1 className={s.srOnly}>スマホ代、ばっさり。スマホ料金とネット回線の比較・無料診断</h1>
        <HomeTabs smaho={smahoPanel} net={netPanel} />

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
