import Link from 'next/link';
import s from '../home.module.css';
import d from './diagnose.module.css';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { Yen } from './Yen';
import { DiagnoseTabs } from './DiagnoseTabs';

export type SavingExample = {
  before: string;
  beforeCost: number;
  after: string;
  afterCost: number;
  note: string;
};

// 比べるブランド・回線の1マス。status（割引料金・受付停止中など条件つき）があるものは最後に並べる。href がないもの（詳細ページ未作成）は押せない表示にする
export type CompareTile = { name: string; cost: number; from: boolean; href?: string; status?: string };

// 質問に順番にチェックが付き、最後に「料金が下がる」結果が出てくるスマホ。
// 既定のスタイルが最後の状態で、動きは CSS アニメーションだけで表現する
function PhoneArt() {
  return (
    <svg className={d.art} viewBox="0 0 300 300" aria-hidden="true">
      <clipPath id="dg-screen"><rect x="74" y="18" width="152" height="264" rx="19" /></clipPath>
      <rect x="62" y="6" width="176" height="288" rx="30" fill="#161a21" />
      <rect x="74" y="18" width="152" height="264" rx="19" fill="#ffd21f" />
      <rect x="125" y="28" width="50" height="11" rx="5.5" fill="#161a21" />
      {[50, 112, 174].map((y, i) => (
        <g key={y} className={d[`card${i + 1}`]}>
          <rect x="86" y={y} width="128" height="54" rx="8" fill="#fff" />
          <rect x="142" y={y + 21} width={[58, 44, 52][i]} height="12" rx="3" fill="#161a21" />
          <circle cx="114" cy={y + 27} r="15" fill="none" stroke="#161a21" strokeWidth="4" />
          <g className={d[`tick${i + 1}`]}>
            <circle cx="114" cy={y + 27} r="19" fill="var(--shu)" />
            <path d={`M105 ${y + 27}l7 7 13-14`} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
      <g clipPath="url(#dg-screen)">
        <g className={d.result}>
          <rect x="74" y="176" width="152" height="130" fill="#161a21" />
          <path d="M97 200l21 25 21-25M118 225v36M99 235h38M99 248h38" fill="none" stroke="#ffd21f" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
          <path className={d.arrow} d="M182 198v58M162 238l20 21 20-21" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
}

// 弱かった電波が強く広がり、窓に明かりがついてチェックが付く家
function HouseArt() {
  return (
    <svg className={d.art} viewBox="0 0 300 300" aria-hidden="true">
      <path d="M52 146h196v144H52z" fill="#fff" />
      <path d="M190 146h58v144h-58z" fill="#e3e0da" />
      <path d="M150 34L286 150H14z" fill="#161a21" />
      <rect x="72" y="176" width="58" height="58" rx="5" fill="#161a21" />
      <rect className={d.light} x="80" y="184" width="42" height="42" rx="2" fill="#ffd21f" />
      <path d="M101 184v42M80 205h42" stroke="#161a21" strokeWidth="6" />
      <rect x="160" y="236" width="62" height="54" rx="8" fill="#ffd21f" />
      <circle cx="178" cy="272" r="5" fill="#161a21" />
      <path d="M192 272h18" stroke="#161a21" strokeWidth="6" strokeLinecap="round" />
      <g fill="none" stroke="var(--shu)" strokeWidth="10" strokeLinecap="round">
        <path className={d.wave1} d="M176 220a20 20 0 0130 0" />
        <path className={d.wave2} d="M161 203a41 41 0 0160 0" />
        <path className={d.wave3} d="M146 186a62 62 0 0190 0" />
      </g>
      <g className={d.badge}>
        <circle cx="150" cy="98" r="32" fill="#ffd21f" />
        <path d="M134 98l12 12 21-24" fill="none" stroke="#161a21" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

export function DiagnoseLanding({
  kind, titleLines, examples, tiles, tilesTitle, tilesNote, faq, jsonLd, onStart,
}: {
  kind: 'smaho' | 'kaisen';
  // 改行位置はブラウザ任せにせず固定する（Safari は文節での折り返しに未対応）
  titleLines: [string, string, string];
  examples: SavingExample[];
  tiles: CompareTile[];
  tilesTitle: string;
  tilesNote: string;
  faq: ReadonlyArray<{ question: string; answer: string }>;
  jsonLd: object;
  onStart: () => void;
}) {
  return (
    <div className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <SiteHeader />
      <main>
        <section className={s.hero}>
          <div className={d.hero}>
            <div>
              <DiagnoseTabs current={kind} />
              <h1>{titleLines[0]}<br />{titleLines[1]}<br className={d.spBreak} />{titleLines[2]}</h1>
              <button type="button" onClick={onStart} className={`${s.btn} ${s.heroMain} ${d.start}`}>
                診断スタート<span aria-hidden="true">→</span>
              </button>
              <p>無料・登録不要・約1分</p>
            </div>
            {kind === 'smaho' ? <PhoneArt /> : <HouseArt />}
          </div>
        </section>

        <section className={s.section}>
          <div className={s.wrap}>
            <h2>たとえば、年間これだけ。</h2>
            <div className={d.cards}>
              {examples.map(ex => (
                <div key={`${ex.before}-${ex.after}`} className={d.card}>
                  <span className={d.note}>{ex.note}</span>
                  <strong className={d.saving}><Yen value={(ex.beforeCost - ex.afterCost) * 12} /><small>円おトク</small></strong>
                  <dl>
                    <div><dt>{ex.before}</dt><dd>{ex.beforeCost.toLocaleString('ja-JP')}円</dd></div>
                    <div className={d.after}><dt>{ex.after}</dt><dd>{ex.afterCost.toLocaleString('ja-JP')}円</dd></div>
                  </dl>
                </div>
              ))}
            </div>
            <p className={s.note}>割引前の月額の差を12か月分にした参考値です（税込）。解約金・工事費・特典は含みません。実際の節約額はご利用状況により異なります。</p>
            <button type="button" onClick={onStart} className={`${s.btn} ${d.again}`}>自分の場合を診断する</button>
          </div>
        </section>

        <section className={s.section}>
          <div className={s.wrap}>
            <h2 className={s.h2s}>{tilesTitle}</h2>
            <ul className={d.tiles}>
              {[...tiles].sort((a, b) => Number(!!a.status) - Number(!!b.status) || a.cost - b.cost).map(t => {
                const body = (
                  <>
                    <span className={d.tileName}>{t.name}</span>
                    <span className={d.tileCost}><Yen value={t.cost} /><small>円{t.from && '〜'}</small></span>
                    {t.status && <span className={d.tileStatus}>{t.status}</span>}
                  </>
                );
                return <li key={t.name}>{t.href ? <Link href={t.href}>{body}</Link> : <div>{body}</div>}</li>;
              })}
            </ul>
            <p className={s.note}>{tilesNote}</p>
            {kind === 'smaho' && <Link href="/carriers" className={`${s.btn} ${d.all}`}>全プランの料金を見る</Link>}
          </div>
        </section>

        <section className={`${s.section} ${s.last}`}>
          <div className={s.wrap}>
            <h2 className={s.h2s}>よくある質問</h2>
            <div className={s.faq}>
              {faq.map(item => (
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
