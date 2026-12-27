import type { Metadata } from 'next';
import Link from 'next/link';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { Breadcrumb } from '../components/Breadcrumb';
import { TrackedLink } from '../components/TrackedLink';
import { formatVerifiedAt } from '../components/VerifiedNote';
import { getKaisenCta, getKaisenImpression, getKaisenLink, isKaisenAffiliate } from '@/data/kaisenAffiliateLinks';
import {
  CARRIER_PICKS, EFFECTIVE_MONTHS, HIKARI_ROWS, HIKARI_UPDATED_AT, feeLabel, sortedRows, type HomeType,
} from '@/data/hikariRecommend';
import s from './hikari.module.css';

const URL = 'https://smaplan.com/hikari';
const TITLE = '光回線おすすめ比較｜スマホ別に1社へ絞る選び方【2026年12月】';
const DESCRIPTION =
  '光回線をスマホ別に1社まで絞れる対応表と、工事費・月額・キャッシュバック・セット割・実質月額の比較表。戸建てとマンションを分け、公式ページで確認した料金と計算条件を載せています。';

export const metadata: Metadata = {
  title: `${TITLE} | スマートプラン`,
  description: DESCRIPTION,
  alternates: { canonical: URL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: URL, type: 'article', images: [{ url: '/og-image.png', width: 1200, height: 630 }] },
  twitter: { card: 'summary_large_image', title: TITLE, description: DESCRIPTION, images: ['/og-image.png'] },
};

const yen = (n: number) => `${n.toLocaleString('ja-JP')}円`;
const nameOf = (id: string) => HIKARI_ROWS.find(r => r.id === id)!.name;
const effectiveOf = (type: HomeType, id: string) => sortedRows(type).find(x => x.row.id === id)!.effective!;
const updated = formatVerifiedAt(HIKARI_UPDATED_AT);

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Article',
  headline: TITLE,
  description: DESCRIPTION,
  datePublished: '2026-12-25',
  dateModified: HIKARI_UPDATED_AT,
  author: { '@type': 'Organization', name: 'スマートプラン' },
  publisher: { '@type': 'Organization', name: 'スマートプラン' },
  mainEntityOfPage: URL,
};

function PriceTable({ type, label }: { type: HomeType; label: string }) {
  return (
    <div className={s.scroll} role="region" aria-label={`${label}の比較表`} tabIndex={0}>
      <table className={`${s.table} ${s.price}`}>
        <thead>
          <tr>
            <th scope="col">回線</th><th scope="col">実質月額</th><th scope="col">月額</th>
            <th scope="col">工事費</th><th scope="col">キャッシュバック</th><th scope="col">スマホのセット割</th>
          </tr>
        </thead>
        <tbody>
          {sortedRows(type).map(({ row, effective }) => {
            const o = row[type];
            return (
              <tr key={row.id}>
                <th scope="row">
                  <a href={`#${row.id}`}>{row.name}</a>
                  <small>{(type === 'mansion' && row.mansionSpeed) || row.speed}</small>
                </th>
                <td>{effective === null ? '計算できず' : <span className={s.eff}>{yen(effective)}</span>}</td>
                <td>{o.monthly}{o.monthlyNote && <small>{o.monthlyNote}</small>}</td>
                <td>{o.construction}<small>{o.constructionNote}</small><small>{feeLabel(o)}</small></td>
                <td>{row.cashback}<small>{row.cashbackNote}</small></td>
                <td>{row.setDiscount}<small>{row.setNote}</small></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default function HikariPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main className={s.main}>
        <Breadcrumb items={[{ label: 'ホーム', href: '/' }, { label: '光回線おすすめ' }]} />
        <h1>光回線おすすめ比較</h1>
        <p className={s.dates}>
          更新日：<time dateTime={HIKARI_UPDATED_AT}>{updated}</time>
          　<a href="#method">料金の調べ方</a>
        </p>

        <section className={s.answer} aria-label="結論">
          <b>結論</b>
          <ol>
            <li>まず、家族が使っているスマホとセット割になる回線を選ぶ。</li>
            <li>
              セット割がないなら実質月額で選ぶ。戸建てはGMO光アクセスが{yen(effectiveOf('house', 'gmobb_hikari'))}、関西ならeo光が{yen(effectiveOf('house', 'eo_hikari'))}。速度重視ならNURO光（{yen(effectiveOf('house', 'nuro_hikari'))}）。
            </li>
            <li>マンションはGMO光アクセスが{yen(effectiveOf('mansion', 'gmobb_hikari'))}で、計算できた中の最安。ドコモのスマホならドコモ光（{yen(effectiveOf('mansion', 'docomo_hikari'))}）。</li>
          </ol>
        </section>
        <p className={s.note}>実質月額は{EFFECTIVE_MONTHS}か月使った場合の1か月あたりの負担です。<a href="#conditions">計算条件</a></p>

        <h2>選び方は3ステップ</h2>
        <ol className={s.steps}>
          <li><strong>スマホで1社に絞る</strong><span>下の対応表で、自分のスマホの行を見ます。家族の台数が多いほど、セット割の差が大きくなります。</span></li>
          <li><strong>住所で使えるか調べる</strong><span>eo光、NURO光、auひかりは使える地域や建物が限られます。申し込み先のエリア検索で確かめます。</span></li>
          <li><strong>実質月額と条件を見る</strong><span>工事費の割引は途中で解約すると止まり、残りの工事費を請求されます。住む予定の年数と契約期間を比べます。</span></li>
        </ol>

        <h2 id="carrier">スマホ別のおすすめ対応表</h2>
        <div className={s.scroll}>
          <table className={`${s.table} ${s.carrier}`}>
            <thead><tr><th scope="col">使っているスマホ</th><th scope="col">選ぶ回線</th><th scope="col">理由</th></tr></thead>
            <tbody>
              {CARRIER_PICKS.map(c => (
                <tr key={c.carrier}>
                  <th scope="row">{c.carrier}</th>
                  <td className={s.pick}><a href={`#${c.pickId}`}>{nameOf(c.pickId)}</a></td>
                  <td>{c.reason}{c.alt && <small>{c.alt}</small>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={s.note}>セット割の額はスマホの料金プランで変わります。au・UQモバイルとソフトバンク・ワイモバイルは、光電話などの有料オプションが条件です。</p>

        <h2 id="house">戸建ての料金比較</h2>
        <PriceTable type="house" label="戸建て" />
        <h2 id="mansion">マンションの料金比較</h2>
        <PriceTable type="mansion" label="マンション" />

        <h3 id="conditions">実質月額の計算条件</h3>
        <ul className={s.list}>
          <li>式：（{EFFECTIVE_MONTHS}か月分の月額＋事務手数料＋工事費−工事費の割引−特典）÷{EFFECTIVE_MONTHS}。税込で、1円未満は四捨五入。</li>
          <li>回線を新しく引き、{EFFECTIVE_MONTHS}か月解約しない場合です。開通月も1か月分として数えています。</li>
          <li>特典は、乗り換えなどの条件がなく、受付中と確認できたものだけを引いています。該当するのはドコモ光の20,000pt（1ptを1円とします）と、GMO光アクセスの申込ページ特典5,000円です。</li>
          <li>スマホのセット割、セット割に必要なオプション、土日の割増工事費、Wi-Fiルーター代、ユニバーサルサービス料は含みません。NURO光の25か月目からのルーター料金と、auひかり（戸建て）の電話770円は、必須または割引の条件なので含めています。</li>
          <li>ドコモ光の工事費は現金の割引ではなく、期間・用途限定のdポイントで戻ります。</li>
          <li>eo光（戸建て）の3年目は、2年目と同じ5,500円として計算しています。</li>
          <li>「計算できず」は、公式で確認できない項目があり計算しなかった回線です。</li>
        </ul>

        <h2 id="apply">各社の申し込み先</h2>
        <p className={s.note}>（PR）は広告リンクです。代理店の申込サイトでは、上の表と特典や条件が違うことがあります。掲載順は広告の有無と関係ありません。</p>
        <ul className={s.offers}>
          {HIKARI_ROWS.map(row => {
            const affiliate = isKaisenAffiliate(row.id);
            const cta = getKaisenCta(row.id);
            const pixel = getKaisenImpression(row.id);
            return (
              <li key={row.id} id={row.id}>
                <div>
                  <b>{row.name}</b>
                  <p>契約期間：{row.term}{cta.note && <><br />{cta.note}</>}</p>
                </div>
                <TrackedLink
                  href={getKaisenLink(row.id)}
                  className={s.cta}
                  target="_blank"
                  rel={affiliate ? 'nofollow noopener sponsored' : 'noopener'}
                  event="outbound_cta_click"
                  params={{ plan_id: row.id, page_type: 'hikari_recommend', is_affiliate: affiliate }}
                >
                  {cta.label}{affiliate && '（PR）'}
                </TrackedLink>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {pixel && <img src={pixel} width={1} height={1} alt="" className={s.pixel} />}
              </li>
            );
          })}
        </ul>
        <p className={s.note}>「GMO光アクセス」はGMOとくとくBB光の正式名称で、同じサービスです。楽天ひかりは新規受付を停止しているため、比較表に入れていません。</p>
        <p>迷ったら、<Link href="/kaisen">10問の回線診断（無料）</Link>でも候補を絞れます。</p>

        <h2 id="method">料金の調べ方</h2>
        <p>各社の公式ページに載っている新規契約の料金を1社ずつ確認しました。代理店だけの特典や、ほかの比較サイトの数字は使っていません。確認できなかった項目は、空欄にせず「要確認」と書いています。</p>
        <ul className={s.list}>
          {HIKARI_ROWS.map(row => (
            <li key={row.id}>
              {row.name}（{formatVerifiedAt(row.checkedAt)}確認）：
              {row.sources.map((src, i) => (
                <span key={src.url}>{i > 0 && '、'}<a href={src.url} target="_blank" rel="noopener noreferrer">{src.label}</a></span>
              ))}
            </li>
          ))}
        </ul>
        <p className={s.note}>料金と特典は予告なく変わります。申し込む前に、申し込み先のページで最新の条件を確認してください。</p>
      </main>
      <SiteFooter />
    </>
  );
}
