import type { ReactNode } from 'react';
import s from '../home.module.css';
import d from './diagnose.module.css';
import { SiteHeader } from './SiteHeader';
import { SiteFooter } from './SiteFooter';
import { Yen } from './Yen';

export type SavingExample = {
  before: string;
  beforeCost: number;
  after: string;
  afterCost: number;
  note: string;
};

// 選択肢に順番にチェックが付いていくスマホ
function PhoneArt() {
  return (
    <svg className={d.art} viewBox="0 0 300 300" aria-hidden="true">
      <rect x="62" y="6" width="176" height="288" rx="30" fill="#161a21" />
      <rect x="74" y="18" width="152" height="264" rx="19" fill="#ffd21f" />
      <rect x="125" y="28" width="50" height="11" rx="5.5" fill="#161a21" />
      {[62, 132, 202].map((y, i) => (
        <g key={y}>
          <rect x="88" y={y} width="124" height="56" rx="8" fill="#fff" />
          <rect x="140" y={y + 22} width={[58, 44, 52][i]} height="12" rx="3" fill="#161a21" />
          <circle cx="114" cy={y + 28} r="14" fill="none" stroke="#161a21" strokeWidth="4" />
          <g className={d.tick} style={{ animationDelay: `${0.5 + i * 0.35}s` }}>
            <circle cx="114" cy={y + 28} r="16" fill="#cf3412" />
            <path d={`M106 ${y + 28}l6 6 11-12`} fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </svg>
  );
}

// 電波が順番に広がる家
function HouseArt() {
  return (
    <svg className={d.art} viewBox="0 0 300 300" aria-hidden="true">
      <path d="M52 146h196v144H52z" fill="#fff" />
      <path d="M190 146h58v144h-58z" fill="#e3e0da" />
      <path d="M150 34L286 150H14z" fill="#161a21" />
      <path d="M76 212h48v78H76z" fill="#161a21" />
      <rect x="160" y="236" width="62" height="54" rx="8" fill="#ffd21f" />
      <circle cx="178" cy="272" r="5" fill="#161a21" />
      <path d="M192 272h18" stroke="#161a21" strokeWidth="6" strokeLinecap="round" />
      <g fill="none" stroke="#cf3412" strokeWidth="10" strokeLinecap="round">
        <path className={d.tick} style={{ animationDelay: '.5s' }} d="M176 220a20 20 0 0130 0" />
        <path className={d.tick} style={{ animationDelay: '.8s' }} d="M161 203a41 41 0 0160 0" />
        <path className={d.tick} style={{ animationDelay: '1.1s' }} d="M146 186a62 62 0 0190 0" />
      </g>
    </svg>
  );
}

export function DiagnoseLanding({
  kind, title, examples, targets, faq, jsonLd, onStart,
}: {
  kind: 'smaho' | 'kaisen';
  title: ReactNode;
  examples: SavingExample[];
  targets: ReactNode;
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
              <h1>{title}</h1>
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
            <h2 className={s.h2s}>比べるプラン</h2>
            <p className={d.targets}>{targets}</p>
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
