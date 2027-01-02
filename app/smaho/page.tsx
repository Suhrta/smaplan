'use client';

import { useState, useEffect, useRef } from 'react';
import { takeDiagnoseFrom } from '../components/DiagnoseLink';
import Link from 'next/link';
import { getLink, getImpression, getMobileCta, isAffiliate } from '@/data/affiliateLinks';
import { track } from '@/lib/analytics';
import { SiteHeader, LogoHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { DiagnoseTabs } from '@/app/components/DiagnoseTabs';
import { DiagnoseLanding, type SavingExample } from '@/app/components/DiagnoseLanding';
import { VerifiedNote, oldestVerifiedAt } from '@/app/components/VerifiedNote';
import { CountUp } from '@/app/components/CountUp';
import plansData from '@/data/plans.json';

type Plan = {
  id: string;
  carrier: string;
  plan_name: string;
  monthly_cost: number;
  monthly_cost_min_with_discounts?: number;
  data_gb: number;
  network: string;
  notes?: string;
};

const plans = plansData as Plan[];
// ブランド数（同じブランドの容量違いは1つと数える）。プラン数（plans.length）とは違うので、表示では両方を書く
const BRAND_COUNT = new Set(plans.map(p => p.carrier.replace(/（.*/, ''))).size;

function getPlan(id: string): Plan {
  return plans.find(p => p.id === id)!;
}

type Question = {
  key: string;
  label: string;
  multi: boolean;
  options: string[];
  input?: 'number';
};

const QUESTIONS: Question[] = [
  {
    key: 'q1_carrier',
    label: '今のキャリアは？',
    multi: false,
    options: ['ドコモ', 'au', 'ソフトバンク', '楽天モバイル', '格安SIM（MVNO）', 'わからない'],
  },
  {
    key: 'q2_monthly_cost',
    label: '今の月額料金はだいたいいくら？',
    multi: false,
    options: [],
    input: 'number',
  },
  {
    key: 'q3_switch',
    label: 'キャリアの乗り換えはアリ？',
    multi: false,
    options: ['安くなるなら乗り換えたい', 'できれば今のキャリアがいい', 'どちらでもいい'],
  },
  {
    key: 'q4_family',
    label: '家族で同じキャリアにまとめてる？',
    multi: false,
    options: ['まとめてる', 'まとめたい', 'バラバラでいい', '一人暮らし'],
  },
  {
    key: 'q5_call',
    label: '電話はどれくらい使う？',
    multi: false,
    options: ['ほぼ使わない・LINE通話メイン', '月に数回は番号通話する', '仕事等で毎日使う'],
  },
  {
    key: 'q6_data_usage',
    label: '外出先（Wi-Fiなし）でスマホをどれくらい使う？',
    multi: false,
    options: ['ほぼWi-Fi環境で足りてる', '通勤・移動中にそこそこ', '外でもガンガン使う'],
  },
  {
    key: 'q7_speed_concern',
    label: '今の通信速度に不満はある？',
    multi: false,
    options: ['不満あり（遅いと感じる）', '特に不満なし', '気にしたことがない'],
  },
  {
    key: 'q8_usage_types',
    label: '外出先で主に何をしてる？',
    multi: true,
    options: ['SNS・ニュース', '動画視聴（YouTube等）', '音楽ストリーミング', 'ゲーム', '仕事・テザリング', '地図・ナビ'],
  },
  {
    key: 'q9_priority',
    label: '一番重視するのは？',
    multi: false,
    options: ['とにかく安さ', '通信速度・安定性', 'データたっぷり', 'サポートの手厚さ'],
  },
  {
    key: 'q10_bundle_discount',
    label: '電気・光回線のセット割を使ってる？',
    multi: false,
    options: ['使ってる', '使ってない', 'わからない'],
  },
];

type Answers = Record<string, string | string[] | number>;

const COST_MIN = 500;
const COST_MAX = 30000;
const UNKNOWN = 'わからない';

type Recommendation = {
  rank: number;
  carrier: string;
  plan_name: string;
  monthly_cost: number;
  data_gb: string;
  call_option: string;
  reason: string;
  annual_saving: number;
  affiliate_key: string;
  discount?: { monthly_cost: number; conditions: string };
};

type RelatedPost = {
  slug: string;
  title: string;
  description: string;
  publishedAt: string;
};

type DiagnoseResult = {
  estimated_data_gb: number;
  current_estimated_cost: number;
  recommendations: Recommendation[];
  advice: string;
  related_posts?: RelatedPost[];
};

type View = 'landing' | 'diagnose' | 'result';

const LOADING_MESSAGES = [
  'あなたの使い方を分析中...',
  '全キャリアのプランを比較中...',
  '最適なプランを探しています...',
  'AIが節約額を計算中...',
  'もうすぐ結果が出ます...',
];

function LoadingMessage() {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => setIdx(i => (i + 1) % LOADING_MESSAGES.length), 2000);
    return () => clearInterval(timer);
  }, []);
  return (
    <p className="text-[15px] text-[#4b515b] animate-[fadeInMsg_0.5s_ease]">
      {LOADING_MESSAGES[idx]}
    </p>
  );
}

function ErrorBanner({ message }: { message: string }) {
  return (
    <div className="mb-4 rounded-lg border border-[#FCA5A5] bg-[#FEE2E2] px-4 py-3 text-[13px] text-[#991B1B]">
      {message}
    </div>
  );
}

function OptionButton({
  label, selected, multi, onClick,
}: {
  label: string;
  selected: boolean;
  multi: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-xl border-2 px-[18px] py-3.5 text-left text-[15px] transition-all duration-150 ${
        selected
          ? 'border-[#cf3412] bg-[#fdf0ec] font-semibold text-[#cf3412]'
          : 'border-[#dcdfe4] bg-white font-medium text-[#161a21] hover:border-[#161a21] hover:bg-[#f5f5f3]'
      }`}
      style={{ minHeight: 56 }}
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center text-[13px] leading-none text-white ${
          multi ? 'rounded' : 'rounded-full'
        } ${
          selected
            ? 'border-2 border-[#cf3412] bg-[#cf3412]'
            : 'border-2 border-[#dcdfe4] bg-transparent'
        }`}
      >
        {selected && (
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        )}
      </span>
      <span className="flex-1">{label}</span>
    </button>
  );
}


const FAQ_ITEMS = [
  {
    question: 'スマプランの診断は本当に無料ですか？',
    answer: 'はい、完全無料です。会員登録も不要で、10問の質問に答えるだけで診断結果が表示されます。',
  },
  {
    question: 'どのキャリアのプランが対象ですか？',
    answer: `ドコモ（ドコモ MAX・mini2）に加え、ahamo・povo・LINEMO・Y!mobile・UQ mobileなどのサブブランド、楽天モバイル、IIJmio・mineoなどの格安SIMまで、${BRAND_COUNT}ブランド・全${plansData.length}プラン（1ブランドに複数プランあり）を比較対象としています。`,
  },
  {
    question: '診断結果の通りに乗り換えないといけませんか？',
    answer: 'いいえ、診断結果はあくまで参考情報です。最終的な判断はご自身でお願いします。',
  },
  {
    question: 'スマホの料金プランを見直すとどれくらい節約できますか？',
    answer: '例えば、ドコモの大容量プラン（月額8,000円台）からahamo（月額3,135円）に乗り換えた場合、月額料金の差だけで年間数万円規模の差が生じます（当サイト試算・割引適用前の基本料金で比較）。実際の節約額はご利用状況や適用される割引により異なります。',
  },
  {
    question: '個人情報の入力は必要ですか？',
    answer: '一切不要です。氏名・電話番号・メールアドレスなどの個人情報は入力しません。',
  },
] as const;

const FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: FAQ_ITEMS.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

function CostInput({
  value,
  onChange,
}: {
  value: string | string[] | number | undefined;
  onChange: (v: number | typeof UNKNOWN | undefined) => void;
}) {
  const isUnknown = value === UNKNOWN;
  const numValue = typeof value === 'number' ? value : undefined;
  const [text, setText] = useState(numValue !== undefined ? String(numValue) : '');

  useEffect(() => {
    if (numValue === undefined) setText('');
    else setText(String(numValue));
  }, [numValue]);

  const outOfRange =
    !isUnknown && text !== '' && (Number(text) < COST_MIN || Number(text) > COST_MAX);

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const raw = e.target.value.replace(/[^0-9]/g, '');
    setText(raw);
    if (raw === '') onChange(undefined);
    else onChange(Number(raw));
  }

  function handleToggleUnknown(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.checked) {
      onChange(UNKNOWN);
    } else {
      onChange(undefined);
    }
  }

  return (
    <div className="mb-6">
      <div className={`flex items-center gap-2.5 rounded-xl border-2 px-[18px] py-3.5 ${
        outOfRange ? 'border-[#FCA5A5]' : 'border-[#dcdfe4]'
      } ${isUnknown ? 'bg-[#f5f5f3] opacity-55' : 'bg-white'}`}>
        <input
          type="number"
          inputMode="numeric"
          min={COST_MIN}
          max={COST_MAX}
          step={100}
          placeholder="例：7000"
          value={isUnknown ? '' : text}
          onChange={handleTextChange}
          disabled={isUnknown}
          className="min-w-0 flex-1 border-none bg-transparent py-1 text-lg font-semibold text-[#161a21] outline-none placeholder:text-[#ccc]"
        />
        <span className="text-sm font-medium text-[#4b515b]">円/月</span>
      </div>

      {outOfRange && (
        <div className="mt-2 text-xs text-[#B91C1C]">
          {COST_MIN.toLocaleString()}〜{COST_MAX.toLocaleString()}円の範囲で入力してください
        </div>
      )}

      <div className="mt-2.5 text-[11px] leading-relaxed text-[#6b717b]">
        ※端末の分割払いを除いた通信料のみを入力してください
      </div>

      <label className="mt-3.5 inline-flex cursor-pointer items-center gap-2 text-sm text-[#4b515b]">
        <input
          type="checkbox"
          checked={isUnknown}
          onChange={handleToggleUnknown}
          className="h-[18px] w-[18px] cursor-pointer accent-[#cf3412]"
        />
        わからない
      </label>
    </div>
  );
}

const STORAGE_KEY = 'smaho_diagnose_progress';

export default function Home() {
  const [view, setView] = useState<View>('landing');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnoseResult | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const restoredRef = useRef(false);

  useEffect(() => {
    return () => { if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current); };
  }, []);

  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;
    // useSearchParams を使うと本文が最初のHTMLに含まれなくなるため、ここで直接読む
    const params = new URLSearchParams(window.location.search);
    // トップの診断ボタン（?start=1）からは、見出しのページを挟まずに1問目から始める。
    // 再読み込みで最初に戻らないよう、URLから start を消す
    if (params.get('start') === '1') {
      window.history.replaceState(null, '', window.location.pathname);
      startDiagnose();
      return;
    }
    const encoded = params.get('a');
    if (encoded) {
      try {
        const decoded = JSON.parse(atob(encoded)) as Answers;
        setAnswers(decoded);
        setStep(QUESTIONS.length - 1);
        setView('diagnose');
        return;
      } catch { /* ignore invalid param */ }
    }
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { view: sv, step: ss, answers: sa } = JSON.parse(saved);
        if (sv === 'diagnose' && ss > 0) {
          setView(sv);
          setStep(ss);
          setAnswers(sa);
        }
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (view === 'diagnose') {
      try {
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ view, step, answers }));
      } catch { /* quota exceeded */ }
    } else if (view === 'landing') {
      try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    }
  }, [view, step, answers]);

  const q = QUESTIONS[step];

  // 途中離脱の計測：各設問に初めて到達したときだけ送る（戻る操作では再送しない）
  const maxStepRef = useRef(-1);
  useEffect(() => {
    if (view !== 'diagnose' || step <= maxStepRef.current) return;
    maxStepRef.current = step;
    track('diagnose_step', { step: step + 1, question: QUESTIONS[step].key });
  }, [view, step]);

  function startDiagnose() {
    track('diagnose_start', { from: takeDiagnoseFrom() });
    maxStepRef.current = -1;
    setView('diagnose');
    setStep(0);
    setAnswers({});
    setResult(null);
    setError(null);
  }

  function handleRetry() {
    track('retry_diagnose');
    resetAll();
  }

  function resetAll() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    setView('landing');
    setStep(0);
    setAnswers({});
    setResult(null);
    setError(null);
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
    window.history.replaceState(null, '', '/smaho');
  }

  function toggle(key: string, val: string, multi: boolean) {
    setAnswers(prev => {
      if (multi) {
        const cur = (prev[key] as string[]) || [];
        return { ...prev, [key]: cur.includes(val) ? cur.filter(v => v !== val) : [...cur, val] };
      }
      return { ...prev, [key]: val };
    });
    if (!multi && step < QUESTIONS.length - 1) {
      if (advanceTimerRef.current) clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = setTimeout(() => {
        setStep(s => s + 1);
        advanceTimerRef.current = null;
      }, 280);
    }
  }

  function setCost(val: number | typeof UNKNOWN | undefined) {
    setAnswers(prev => {
      const next = { ...prev };
      if (val === undefined) delete next.q2_monthly_cost;
      else next.q2_monthly_cost = val;
      return next;
    });
  }

  function isSelected(key: string, val: string) {
    const a = answers[key];
    if (Array.isArray(a)) return a.includes(val);
    return a === val;
  }

  function canNext() {
    const a = answers[q.key];
    if (Array.isArray(a)) return a.length > 0;
    if (q.input === 'number') {
      if (a === UNKNOWN) return true;
      return typeof a === 'number' && a >= COST_MIN && a <= COST_MAX;
    }
    return !!a;
  }

  async function submitDiagnosis() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'エラーが発生しました');
      setResult(data);
      setView('result');
      try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* ignore */ }
      try {
        const encoded = btoa(JSON.stringify(answers));
        window.history.replaceState(null, '', `/smaho?a=${encoded}`);
      } catch { /* ignore */ }
      track('diagnose_complete');
    } catch (e) {
      track('diagnose_error', { message: e instanceof Error ? e.message : 'unknown' });
      setError(e instanceof Error ? e.message : 'エラーが発生しました');
    } finally {
      setLoading(false);
    }
  }

  async function handleNext() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (step < QUESTIONS.length - 1) {
      setStep(s => s + 1);
    } else {
      await submitDiagnosis();
    }
  }

  function handleBack() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (step > 0) setStep(s => s - 1);
    // 1問目の「トップへ」はサイトのトップへ（回線診断からは家のネットのタブ）
    else window.location.assign('/');
  }

  // ── Loading ──
  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-6 p-6">
        <style>{`
          @keyframes pulse { 0%,100%{transform:scale(1);opacity:0.9} 50%{transform:scale(1.15);opacity:1} }
          @keyframes fadeInMsg { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        `}</style>
        <div className="flex gap-2.5">
          {[0, 0.15, 0.3].map((d, i) => (
            <span
              key={i}
              className="h-3.5 w-3.5 rounded-full"
              style={{
                background: '#cf3412',
                animation: `pulse 1.1s ease-in-out ${d}s infinite`,
              }}
            />
          ))}
        </div>
        <LoadingMessage />
      </main>
    );
  }

  // ── Landing ──
  if (view === 'landing') {
    const example = (beforeId: string, afterId: string, note: string): SavingExample => {
      const before = getPlan(beforeId);
      const after = getPlan(afterId);
      return { before: before.carrier, beforeCost: before.monthly_cost, after: after.carrier, afterCost: after.monthly_cost, note };
    };
    return (
      <DiagnoseLanding
        kind="smaho"
        titleLines={['スマホ代、', '10問で', '見直す。']}
        examples={[
          example('docomo_max', 'ahamo_30gb', '無制限から40GBへ'),
          example('ymobile_simple3_s', 'iijmio_5gb', '同じ5GBのまま'),
          example('ahamo_110gb', 'rakuten_saikyo', '120GBから無制限へ'),
        ]}
        tilesTitle={`比べるのは、この${BRAND_COUNT}ブランド（全${plans.length}プラン）。`}
        tilesNote="各ブランドでいちばん安いプランの割引前の月額です（税込）。"
        tiles={Array.from(new Set(plans.map(p => p.carrier.replace(/（.*/, '')))).map(name => {
          const own = plans.filter(p => p.carrier.replace(/（.*/, '') === name).sort((a, b) => a.monthly_cost - b.monthly_cost);
          return { name, cost: own[0].monthly_cost, from: own.length > 1, href: `/carrier/${own[0].id}` };
        })}
        faq={FAQ_ITEMS}
        jsonLd={FAQ_JSON_LD}
        onStart={startDiagnose}
      />
    );
  }

  // ── Result ──
  if (view === 'result' && result) {
    const topRec = result.recommendations[0];
    const topSaving = topRec?.annual_saving ?? 0;
    const shareText = `AIが私にぴったりのスマホプランを診断してくれた！\n1位: ${topRec?.carrier} ${topRec?.plan_name}\n${topSaving > 0 ? `年間${topSaving.toLocaleString()}円お得に！\n` : ''}\nあなたも試してみて\nhttps://smaplan.com/smaho`;

    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-[560px] px-5 pt-5 pb-10">

        <div className="mb-3 flex justify-end">
          <button onClick={resetAll} className="rounded-lg border border-[#dcdfe4] bg-transparent px-3.5 py-1.5 text-xs text-[#4b515b] transition-colors hover:bg-[#f5f5f3]">
            ← やり直す
          </button>
        </div>

        {error && <ErrorBanner message={error} />}

        {topSaving > 0 && (
          <>
            <div className="mb-2 rounded-2xl p-7 text-center text-white" style={{ background: '#cf3412' }}>
              <div className="mb-1.5 text-[13px] opacity-90">乗り換えたら</div>
              <div className="mb-1 text-4xl font-extrabold leading-[1.1]">
                年間 <CountUp value={topSaving} />円
              </div>
              <div className="text-lg font-bold">おトクに！</div>
            </div>
            <div className="mb-6 px-2 text-center text-xs leading-relaxed text-[#4b515b]">
              ※AIによる推定値です。実際の金額はご利用状況・割引適用により異なります
            </div>
          </>
        )}

        <div className="mb-6 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#dcdfe4] bg-white p-4">
            <div className="mb-1 text-[11px] text-[#6b717b]">推定データ使用量</div>
            <div className="text-[22px] font-bold text-[#161a21]">
              月 {result.estimated_data_gb}GB
            </div>
          </div>
          <div className="rounded-xl border border-[#dcdfe4] bg-white p-4">
            <div className="mb-1 text-[11px] text-[#6b717b]">現在の推定月額</div>
            <div className="text-[22px] font-bold text-[#161a21]">
              {result.current_estimated_cost.toLocaleString()}円
            </div>
          </div>
        </div>

        <div className="mb-3 text-sm font-bold text-[#4b515b]">
          おすすめプラン TOP 3
        </div>

        <div className="sp-result-table-wrap mb-5 overflow-x-auto rounded-xl border border-[#dcdfe4] bg-white">
          <table className="w-full border-collapse text-[13px]" style={{ tableLayout: 'fixed' }}>
            <thead>
              <tr className="bg-[#f5f5f3]">
                <th className="border-b border-[#dcdfe4] px-2 py-2.5 text-left text-[11px] font-bold text-[#4b515b]" style={{ width: '38%' }}>プラン名</th>
                <th className="border-b border-[#dcdfe4] px-1.5 py-2.5 text-right text-[11px] font-bold text-[#4b515b]" style={{ width: '22%' }}>月額</th>
                <th className="border-b border-[#dcdfe4] px-1.5 py-2.5 text-right text-[11px] font-bold text-[#4b515b]" style={{ width: '18%' }}>データ</th>
                <th className="border-b border-[#dcdfe4] px-2 py-2.5 text-right text-[11px] font-bold text-[#4b515b]" style={{ width: '22%' }}>年間節約</th>
              </tr>
            </thead>
            <tbody>
              {result.recommendations.map((rec, i) => {
                const isLast = i === result.recommendations.length - 1;
                const isTop = i === 0;
                return (
                  <tr key={i}>
                    <td className={`overflow-hidden text-ellipsis px-2 py-3 text-[13px] font-semibold text-[#161a21] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>
                      <span className={`mr-1.5 text-[11px] font-bold ${isTop ? 'text-[#cf3412]' : 'text-[#6b717b]'}`}>
                        {rec.rank}位
                      </span>
                      {rec.plan_name}
                    </td>
                    <td className={`px-1.5 py-3 text-right text-[13px] font-bold text-[#cf3412] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>
                      {rec.monthly_cost.toLocaleString()}円
                    </td>
                    <td className={`overflow-hidden text-ellipsis px-1.5 py-3 text-right text-xs text-[#4b515b] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>
                      {rec.data_gb}
                    </td>
                    <td className={`px-2 py-3 text-right text-xs font-bold ${rec.annual_saving > 0 ? 'text-[#16A34A]' : 'text-[#6b717b]'} ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>
                      {rec.annual_saving > 0 ? `${rec.annual_saving.toLocaleString()}円` : '—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mb-6 flex flex-col gap-4">
          {result.recommendations.map((rec, i) => {
            const isTop = i === 0;
            const diff = result.current_estimated_cost - rec.monthly_cost;
            return (
              <div
                key={i}
                className={`relative overflow-hidden rounded-2xl bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                  isTop
                    ? 'border-2 border-[#cf3412]'
                    : 'border border-[#dcdfe4]'
                }`}
              >
                {isTop && (
                  <div className="py-2 px-4 text-center text-xs font-extrabold tracking-[0.06em] text-white" style={{ background: '#cf3412' }}>
                    最もおすすめ
                  </div>
                )}
                <div className="p-5">
                  <div className="mb-3 flex items-center gap-2">
                    <span className={`rounded-full px-3 py-[3px] text-xs font-bold text-white ${isTop ? '' : 'bg-[#4b515b]'}`} style={isTop ? { background: '#cf3412' } : undefined}>
                      {rec.rank}位
                    </span>
                    <span className="text-xs text-[#4b515b]">{rec.carrier}</span>
                  </div>

                  <div className={`mb-3 font-bold text-[#161a21] ${isTop ? 'text-xl' : 'text-lg'}`}>
                    {rec.plan_name}
                  </div>

                  <div className="mb-3 flex items-baseline gap-2 rounded-[10px] bg-[#fdf0ec] px-3.5 py-3">
                    <span className={`font-extrabold text-[#cf3412] ${isTop ? 'text-[30px]' : 'text-[26px]'}`}>
                      {rec.monthly_cost.toLocaleString()}
                    </span>
                    <span className="text-[13px] font-semibold text-[#cf3412]">円/月</span>
                    {diff > 0 && (
                      <span className="ml-auto rounded-md bg-[#DCFCE7] px-2 py-[3px] text-xs font-bold text-[#16A34A]">
                        -{diff.toLocaleString()}円/月
                      </span>
                    )}
                  </div>

                  {rec.discount && (
                    <p className="-mt-1 mb-3 rounded-lg border border-dashed border-[#dcdfe4] px-3 py-2 text-xs leading-relaxed text-[#4b515b]">
                      <span className="font-bold text-[#161a21]">条件付き最安 {rec.discount.monthly_cost.toLocaleString()}円/月</span>
                      （上の金額は通常料金）：{rec.discount.conditions}。他サービスの料金は別途かかります。
                    </p>
                  )}

                  <div className="mb-3 flex flex-wrap gap-1.5">
                    <span className="flex items-center gap-1 rounded-md border border-[#dcdfe4] bg-[#f5f5f3] px-2.5 py-1 text-xs text-[#4b515b]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/><path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/></svg>
                      {rec.data_gb}
                    </span>
                    <span className="flex items-center gap-1 rounded-md border border-[#dcdfe4] bg-[#f5f5f3] px-2.5 py-1 text-xs text-[#4b515b]">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92Z"/></svg>
                      {rec.call_option}
                    </span>
                  </div>

                  <p className="mb-4 text-sm leading-relaxed text-[#161a21]">
                    {rec.reason}
                  </p>

                  {rec.annual_saving > 0 && (
                    <div className="mb-4 flex items-center gap-1.5 text-[13px] font-bold text-[#16A34A]">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 6v12"/><path d="M15.5 9.5c-.3-1-1.5-1.5-3.5-1.5s-3.1.8-3.1 2c0 2.4 6.1 1.2 6.1 4 0 1.3-1.5 2-3.5 2s-3.2-.5-3.5-1.5"/></svg>
                      年間 {rec.annual_saving.toLocaleString()}円 節約
                    </div>
                  )}

                  <a
                    href={rec.affiliate_key ? getLink(rec.affiliate_key) : '#'}
                    target="_blank"
                    rel="nofollow noopener sponsored"
                    onClick={() => track('affiliate_click', {
                      plan_name: rec.plan_name,
                      carrier: rec.carrier,
                      rank: rec.rank,
                      plan_id: rec.affiliate_key,
                      page_type: 'smaho_result',
                      is_affiliate: isAffiliate(rec.affiliate_key),
                    })}
                    className={`flex w-full items-center justify-center rounded-xl py-3 text-[15px] font-bold no-underline transition-all duration-200 hover:brightness-110 ${
                      isTop
                        ? 'text-white'
                        : 'border-2 border-[#cf3412] bg-white text-[#cf3412] hover:bg-[#fdf0ec]'
                    }`}
                    style={isTop ? { background: '#cf3412', minHeight: 48 } : { minHeight: 48 }}
                  >
                    {isAffiliate(rec.affiliate_key)
                      ? `${getMobileCta(rec.affiliate_key).note ? getMobileCta(rec.affiliate_key).label : `${rec.carrier.replace(/（.*?）/g, "")}の申込ページへ`} →（PR）`
                      : '詳細を見る →'}
                  </a>
                  {getMobileCta(rec.affiliate_key).note && (
                    <p className="mt-2 text-[11px] leading-relaxed text-[#6b717b]">{getMobileCta(rec.affiliate_key).note}</p>
                  )}
                  {getImpression(rec.affiliate_key) && (
                    <img src={getImpression(rec.affiliate_key)!} width={1} height={1} alt="" className="pointer-events-none absolute opacity-0" />
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <VerifiedNote verifiedAt={oldestVerifiedAt(plansData)} style={{ marginBottom: 24 }} />

        {result.advice && (
          <div className="mb-6 rounded-2xl border border-[#dcdfe4] bg-white p-5">
            <div className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-[#cf3412]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
              AIからのアドバイス
            </div>
            <p className="text-sm leading-[1.8] text-[#161a21]">
              {result.advice}
            </p>
          </div>
        )}

        {result.related_posts && result.related_posts.length > 0 && (
          <div className="mb-6">
            <div className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#4b515b]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
              あわせて読みたい
            </div>
            <div className="flex flex-col gap-2.5">
              {result.related_posts.map(p => (
                <Link
                  key={p.slug}
                  href={`/blog/${p.slug}`}
                  onClick={() => track('related_post_click', { slug: p.slug })}
                  className="block rounded-xl border border-[#dcdfe4] bg-white px-4 py-3.5 no-underline transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#161a21]"
                >
                  <div className="mb-1 text-sm font-bold leading-[1.5] text-[#161a21]">
                    {p.title}
                  </div>
                  <div className="text-xs leading-relaxed text-[#4b515b]" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                    {p.description}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-col items-center gap-3">
          <a
            href={`https://x.com/intent/post?text=${encodeURIComponent(shareText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-[10px] bg-black px-7 py-3 text-sm font-bold text-white no-underline transition-opacity hover:opacity-80"
            style={{ minHeight: 48 }}
          >
            𝕏 結果をシェアする
          </a>
          <button
            onClick={handleRetry}
            className="rounded-[10px] border border-[#dcdfe4] bg-transparent px-6 py-2.5 text-sm font-semibold text-[#4b515b] transition-colors hover:bg-[#f5f5f3]"
            style={{ minHeight: 44 }}
          >
            もう一度診断する
          </button>
        </div>
      </main>
      <SiteFooter />
      </>
    );
  }

  // ── Diagnose ──
  const remaining = QUESTIONS.length - step - 1;
  const percent = Math.round(((step + 1) / QUESTIONS.length) * 100);

  return (
    <main className="mx-auto max-w-[560px] px-5 pb-10">
      <LogoHeader compact />
      <div className="text-center"><DiagnoseTabs current="smaho" onDark={false} /></div>

      <div className="mb-2.5 flex items-center gap-1">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-[3px] transition-colors duration-300"
            style={{ background: i <= step ? '#cf3412' : '#dcdfe4' }}
          />
        ))}
      </div>
      <div className="mb-5 flex items-center justify-between gap-2 text-xs text-[#4b515b]">
        <span>質問 {step + 1} / {QUESTIONS.length}（{percent}% 完了）</span>
        <span className="inline-flex gap-2.5">
          {q.multi && <span>複数選択可</span>}
          {remaining > 0 && remaining <= 3 && (
            <span className="font-bold text-[#16A34A]">あと{remaining}問！</span>
          )}
        </span>
      </div>

      <h2 className="mb-5 flex items-start gap-2.5 text-[22px] font-bold leading-[1.5] text-[#161a21]">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-extrabold tracking-[0.02em] text-white" style={{ background: '#cf3412' }}>
          Q{step + 1}
        </span>
        <span className="flex-1">{q.label}</span>
      </h2>

      {q.input === 'number' ? (
        <CostInput
          value={answers.q2_monthly_cost}
          onChange={setCost}
        />
      ) : (
        <div className="mb-6 flex flex-col gap-2.5">
          {q.options.map(opt => (
            <OptionButton
              key={opt}
              label={opt}
              selected={isSelected(q.key, opt)}
              multi={q.multi}
              onClick={() => toggle(q.key, opt, q.multi)}
            />
          ))}
        </div>
      )}

      {error && <ErrorBanner message={error} />}

      <div className="flex gap-2.5">
        <button
          onClick={handleBack}
          className="shrink-0 rounded-xl border border-[#dcdfe4] bg-transparent px-5 py-3.5 text-[15px] font-semibold text-[#4b515b] transition-colors hover:bg-[#f5f5f3]"
          style={{ minHeight: 52 }}
        >
          {step === 0 ? '← トップへ' : '← 戻る'}
        </button>
        {(q.multi || q.input === 'number' || step === QUESTIONS.length - 1) && (
          <button
            onClick={handleNext}
            disabled={!canNext()}
            className={`flex-1 rounded-xl border-none py-3.5 text-[15px] font-bold transition-all duration-150 ${
              canNext()
                ? 'text-white hover:brightness-110'
                : 'cursor-default text-[#6b717b]'
            }`}
            style={{
              background: canNext()
                ? '#cf3412'
                : '#dcdfe4',
              minHeight: 52,
            }}
          >
            {step < QUESTIONS.length - 1 ? '次へ →' : 'AIに診断してもらう'}
          </button>
        )}
      </div>
    </main>
  );
}
