'use client';

import { useState, useEffect, useRef } from 'react';
import { takeDiagnoseFrom } from '../components/DiagnoseLink';
import Link from 'next/link';
import { getKaisenLink, getKaisenImpression, getKaisenCta, isKaisenAffiliate } from '@/data/kaisenAffiliateLinks';
import { track } from '@/lib/analytics';
import { VerifiedNote, oldestVerifiedAt } from '@/app/components/VerifiedNote';
import kaisenPlansData from '@/data/kaisen-plans.json';
import { KAISEN_PAGE_IDS } from '@/lib/kaisenPages';
import { SiteHeader, LogoHeader } from '@/app/components/SiteHeader';
import { SiteFooter } from '@/app/components/SiteFooter';
import { DiagnoseTabs } from '@/app/components/DiagnoseTabs';
import { DiagnoseLanding } from '@/app/components/DiagnoseLanding';

const kaisenPlan = (id: string) => kaisenPlansData.find(p => p.id === id)!;
const PLAN_COUNT = kaisenPlansData.length;
const DOCOMO_HIKARI = kaisenPlan('docomo_hikari');
const GMO_HIKARI = kaisenPlan('gmobb_hikari');
const OTEGARU_HIKARI = kaisenPlan('otegaru_hikari');
const SOFTBANK_AIR = kaisenPlan('softbank_air');
const HOME_5G = kaisenPlan('docomo_home5g');

type Question = {
  key: string;
  label: string;
  multi: boolean;
  options: string[];
};

const PREFECTURES = [
  '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県',
  '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県',
  '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県',
  '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県',
  '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県',
  '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県',
  '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県',
];

const QUESTIONS: Question[] = [
  {
    key: 'q1_housing',
    label: 'お住まいのタイプは？',
    multi: false,
    options: ['戸建て', 'マンション・アパート'],
  },
  {
    key: 'q2_region',
    label: 'お住まいの地域は？',
    multi: false,
    options: PREFECTURES,
  },
  {
    key: 'q3_current_line',
    label: '今使っているネット回線は？',
    multi: false,
    options: ['光回線', 'ホームルーター', 'モバイルWiFi', 'なし（新規契約）'],
  },
  {
    key: 'q4_users',
    label: 'ネットを使う人数は？',
    multi: false,
    options: ['1人', '2〜3人', '4人以上'],
  },
  {
    key: 'q5_usage',
    label: '主な用途は？（複数選択可）',
    multi: true,
    options: ['動画視聴（YouTube・Netflix等）', 'オンラインゲーム', 'テレワーク・Web会議', 'SNS・ブラウジング'],
  },
  {
    key: 'q6_speed',
    label: '通信速度はどれくらい重視する？',
    multi: false,
    options: ['とにかく速いのがいい', '普通に使えればOK'],
  },
  {
    key: 'q7_smartphone',
    label: '使っているスマホのキャリアは？',
    multi: false,
    options: ['ドコモ', 'au', 'ソフトバンク', '楽天モバイル', '格安SIM（MVNO）', 'なし・わからない'],
  },
  {
    key: 'q8_budget',
    label: '月額の予算は？',
    multi: false,
    options: ['3,000円以下', '3,000〜5,000円', '5,000円以上', '気にしない'],
  },
  {
    key: 'q9_construction',
    label: '開通工事はできる？',
    multi: false,
    options: ['工事OK', '工事NG（できない・したくない）', 'わからない'],
  },
  {
    key: 'q10_priority',
    label: '一番重視するのは？',
    multi: false,
    options: ['料金の安さ', '通信速度', 'キャッシュバック・特典', '手軽さ（工事不要など）'],
  },
];

type Answers = Record<string, string | string[]>;

type Recommendation = {
  rank: number;
  name: string;
  type: string;
  monthly_cost: number;
  max_speed: string;
  reason: string;
  cashback: string;
  affiliate_key: string;
};

type DiagnoseResult = {
  housing_type: string;
  recommendations: Recommendation[];
  advice: string;
};

type View = 'landing' | 'diagnose' | 'result';

const LOADING_MESSAGES = [
  'あなたの使い方を分析中...',
  '全回線プランを比較中...',
  '最適な回線を探しています...',
  'AIがおすすめを選定中...',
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
          ? 'border-[var(--shu)] bg-[var(--shu-soft)] font-semibold text-[var(--shu)]'
          : 'border-[#dcdfe4] bg-white font-medium text-[#161a21] hover:border-[#161a21] hover:bg-[#f5f5f3]'
      }`}
      style={{ minHeight: 56 }}
    >
      <span
        className={`flex h-5 w-5 shrink-0 items-center justify-center text-[13px] leading-none text-white ${
          multi ? 'rounded' : 'rounded-full'
        } ${
          selected
            ? 'border-2 border-[var(--shu)] bg-[var(--shu)]'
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

const KAISEN_FAQ_ITEMS = [
  {
    question: '回線診断は本当に無料ですか？',
    answer: 'はい、完全無料です。会員登録も不要で、10問の質問に答えるだけで診断結果が表示されます。',
  },
  {
    question: '光回線とホームルーターのどちらがいいですか？',
    answer: '安定した速度と大容量通信が必要なら光回線がおすすめです。工事ができない物件や、すぐにネットを使いたい場合はホームルーターが便利です。診断ではお住まいの状況に合わせて最適なタイプを提案します。',
  },
  {
    question: '今の回線から乗り換えると工事が必要ですか？',
    answer: '光回線の場合は原則として開通工事が必要です。ただしフレッツ光コラボ同士の乗り換え（事業者変更）なら工事不要な場合がほとんどです。ホームルーターやモバイルWiFiは工事不要で、届いたその日から使えます。',
  },
  {
    question: 'スマホとのセット割はどれくらいお得ですか？',
    answer: 'ドコモ・au・ソフトバンクのスマホをお使いの場合、対応する光回線とのセット割で毎月550〜1,100円の割引が適用されます。家族全員に適用されるプランが多いため、世帯人数が多いほど割引効果は大きくなります。具体的な割引額は各事業者の最新条件をご確認ください。',
  },
  {
    question: '個人情報の入力は必要ですか？',
    answer: '一切不要です。氏名・電話番号・メールアドレスなどの個人情報は入力しません。',
  },
] as const;

const KAISEN_FAQ_JSON_LD = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: KAISEN_FAQ_ITEMS.map(item => ({
    '@type': 'Question',
    name: item.question,
    acceptedAnswer: { '@type': 'Answer', text: item.answer },
  })),
};

const KAISEN_STORAGE_KEY = 'kaisen_diagnose_progress';

export default function KaisenPage() {
  const [view, setView] = useState<View>('landing');
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<DiagnoseResult | null>(null);
  const advanceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [prefectureFilter, setPrefectureFilter] = useState('');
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
      const saved = sessionStorage.getItem(KAISEN_STORAGE_KEY);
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
        sessionStorage.setItem(KAISEN_STORAGE_KEY, JSON.stringify({ view, step, answers }));
      } catch { /* quota exceeded */ }
    } else if (view === 'landing') {
      try { sessionStorage.removeItem(KAISEN_STORAGE_KEY); } catch { /* ignore */ }
    }
  }, [view, step, answers]);

  const q = QUESTIONS[step];

  // 途中離脱の計測：各設問に初めて到達したときだけ送る（戻る操作では再送しない）
  const maxStepRef = useRef(-1);
  useEffect(() => {
    if (view !== 'diagnose' || step <= maxStepRef.current) return;
    maxStepRef.current = step;
    track('kaisen_diagnose_step', { step: step + 1, question: QUESTIONS[step].key });
  }, [view, step]);

  function startDiagnose() {
    track('kaisen_diagnose_start', { from: takeDiagnoseFrom() });
    maxStepRef.current = -1;
    setView('diagnose');
    setStep(0);
    setAnswers({});
    setResult(null);
    setError(null);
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
    setPrefectureFilter('');
    try { sessionStorage.removeItem(KAISEN_STORAGE_KEY); } catch { /* ignore */ }
    window.history.replaceState(null, '', '/kaisen');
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
        setPrefectureFilter('');
      }, 280);
    }
  }

  function isSelected(key: string, val: string) {
    const a = answers[key];
    if (Array.isArray(a)) return a.includes(val);
    return a === val;
  }

  function canNext() {
    const a = answers[q.key];
    if (Array.isArray(a)) return a.length > 0;
    return !!a;
  }

  async function submitDiagnosis() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/kaisen-diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'エラーが発生しました');
      setResult(data);
      setView('result');
      try { sessionStorage.removeItem(KAISEN_STORAGE_KEY); } catch { /* ignore */ }
      try {
        const encoded = btoa(JSON.stringify(answers));
        window.history.replaceState(null, '', `/kaisen?a=${encoded}`);
      } catch { /* ignore */ }
      track('kaisen_diagnose_complete');
    } catch (e) {
      track('kaisen_diagnose_error', { message: e instanceof Error ? e.message : 'unknown' });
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
      setPrefectureFilter('');
    } else {
      await submitDiagnosis();
    }
  }

  function handleBack() {
    if (advanceTimerRef.current) {
      clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    if (step > 0) { setStep(s => s - 1); setPrefectureFilter(''); }
    // 1問目の「トップへ」はサイトのトップへ（回線診断からは家のネットのタブ）
    else window.location.assign('/#net');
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
                background: 'var(--shu)',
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
    return (
      <DiagnoseLanding
        kind="kaisen"
        titleLines={['家のネット、', '10問で', '見直す。']}
        examples={[
          {
            before: DOCOMO_HIKARI.name, beforeCost: DOCOMO_HIKARI.monthly_cost_house,
            after: GMO_HIKARI.name, afterCost: GMO_HIKARI.monthly_cost_house, note: '戸建ての光回線',
          },
          {
            before: DOCOMO_HIKARI.name, beforeCost: DOCOMO_HIKARI.monthly_cost_mansion,
            after: OTEGARU_HIKARI.name, afterCost: OTEGARU_HIKARI.monthly_cost_mansion, note: 'マンションの光回線',
          },
          {
            before: SOFTBANK_AIR.name, beforeCost: SOFTBANK_AIR.monthly_cost_house,
            after: HOME_5G.name, afterCost: HOME_5G.monthly_cost_house, note: '工事なしのルーター',
          },
        ]}
        tilesTitle={`比べるのは、この${PLAN_COUNT}回線。`}
        tilesNote="割引前の月額です（税込）。「〜」はマンションの料金で、戸建ては高くなります。NURO光は24か月目までの割引料金で、通常はマンション5,720円です。eo光は戸建ての料金です。"
        tiles={kaisenPlansData.map(p => {
          // マンション料金が未確認の回線（eo光）は、確認できた戸建ての料金を出す
          const cost = p.verified_at ? Math.min(p.monthly_cost_house, p.monthly_cost_mansion) : p.monthly_cost_house;
          return {
            name: p.name.replace(' モバイル', '\nモバイル'),
            cost,
            from: cost < p.monthly_cost_house,
            href: KAISEN_PAGE_IDS.has(p.id) ? `/kaisen/${p.id}` : undefined,
            status: 'sales_suspended' in p ? '新規受付 停止中' : 'price_note' in p ? '2年割の適用中' : undefined,
          };
        })}
        faq={KAISEN_FAQ_ITEMS}
        jsonLd={KAISEN_FAQ_JSON_LD}
        onStart={startDiagnose}
      />
    );
  }

  // ── Result ──
  if (view === 'result' && result) {
    const topRec = result.recommendations[0];
    const shareText = `AIが私にぴったりのネット回線を診断してくれた！\n1位: ${topRec?.name}（${topRec?.type}）\n月額${topRec?.monthly_cost.toLocaleString()}円\n\nあなたも試してみて\nhttps://smaplan.com/kaisen`;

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

          {/* Header Banner */}
          <div className="mb-6 rounded-2xl p-7 text-center text-white" style={{ background: 'var(--shu)' }}>
            <div className="mb-1.5 text-[13px] opacity-90">あなたにおすすめの回線</div>
            <div className="mb-1 text-2xl font-extrabold leading-[1.2]">
              {topRec?.name}
            </div>
            <div className="text-sm opacity-85">
              {topRec?.type} ・ 月額 {topRec?.monthly_cost.toLocaleString()}円
            </div>
          </div>

          {/* Summary */}
          <div className="mb-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#dcdfe4] bg-white p-4">
              <div className="mb-1 text-[11px] text-[#6b717b]">住居タイプ</div>
              <div className="text-lg font-bold text-[#161a21]">{result.housing_type}</div>
            </div>
            <div className="rounded-xl border border-[#dcdfe4] bg-white p-4">
              <div className="mb-1 text-[11px] text-[#6b717b]">比較回線数</div>
              <div className="text-lg font-bold text-[#161a21]">全{PLAN_COUNT}プラン</div>
            </div>
          </div>

          <div className="mb-3 text-sm font-bold text-[#4b515b]">おすすめ回線 TOP 3</div>

          {/* Table */}
          <div className="mb-5 overflow-x-auto rounded-xl border border-[#dcdfe4] bg-white">
            <table className="w-full border-collapse text-[13px]" style={{ tableLayout: 'fixed' }}>
              <thead>
                <tr className="bg-[#f5f5f3]">
                  <th className="border-b border-[#dcdfe4] px-2 py-2.5 text-left text-[11px] font-bold text-[#4b515b]" style={{ width: '35%' }}>回線名</th>
                  <th className="border-b border-[#dcdfe4] px-1.5 py-2.5 text-center text-[11px] font-bold text-[#4b515b]" style={{ width: '22%' }}>タイプ</th>
                  <th className="border-b border-[#dcdfe4] px-1.5 py-2.5 text-right text-[11px] font-bold text-[#4b515b]" style={{ width: '20%' }}>月額</th>
                  <th className="border-b border-[#dcdfe4] px-2 py-2.5 text-right text-[11px] font-bold text-[#4b515b]" style={{ width: '23%' }}>最大速度</th>
                </tr>
              </thead>
              <tbody>
                {result.recommendations.map((rec, i) => {
                  const isLast = i === result.recommendations.length - 1;
                  const isTop = i === 0;
                  return (
                    <tr key={i}>
                      <td className={`px-2 py-3 text-[13px] font-semibold text-[#161a21] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>
                        <span className={`mr-1.5 text-[11px] font-bold ${isTop ? 'text-[var(--shu)]' : 'text-[#6b717b]'}`}>{rec.rank}位</span>
                        {rec.name}
                      </td>
                      <td className={`px-1.5 py-3 text-center text-[11px] text-[#4b515b] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>{rec.type}</td>
                      <td className={`px-1.5 py-3 text-right text-[13px] font-bold text-[var(--shu)] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>{rec.monthly_cost.toLocaleString()}円</td>
                      <td className={`px-2 py-3 text-right text-xs text-[#4b515b] ${isLast ? '' : 'border-b border-[#dcdfe4]'}`}>{rec.max_speed}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Detailed Cards */}
          <div className="mb-6 flex flex-col gap-4">
            {result.recommendations.map((rec, i) => {
              const isTop = i === 0;
              return (
                <div
                  key={i}
                  className={`relative overflow-hidden rounded-2xl bg-white transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                    isTop
                      ? 'border-2 border-[var(--shu)]'
                      : 'border border-[#dcdfe4]'
                  }`}
                >
                  {isTop && (
                    <div className="px-4 py-2 text-center text-xs font-extrabold tracking-[0.06em] text-white" style={{ background: 'var(--shu)' }}>
                      最もおすすめ
                    </div>
                  )}
                  <div className="p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <span className={`rounded-full px-3 py-[3px] text-xs font-bold text-white ${isTop ? '' : 'bg-[#4b515b]'}`} style={isTop ? { background: 'var(--shu)' } : undefined}>
                        {rec.rank}位
                      </span>
                      <span className="rounded-md border border-[#dcdfe4] bg-[#f5f5f3] px-2.5 py-[3px] text-[11px] font-semibold text-[#4b515b]">
                        {rec.type}
                      </span>
                    </div>

                    <div className={`mb-3 font-bold text-[#161a21] ${isTop ? 'text-xl' : 'text-lg'}`}>
                      {rec.name}
                    </div>

                    <div className="mb-3 flex items-baseline gap-2 rounded-[10px] bg-[var(--shu-soft)] px-3.5 py-3">
                      <span className={`font-extrabold text-[var(--shu)] ${isTop ? 'text-[30px]' : 'text-[26px]'}`}>
                        {rec.monthly_cost.toLocaleString()}
                      </span>
                      <span className="text-[13px] font-semibold text-[var(--shu)]">円/月</span>
                    </div>

                    <div className="mb-3 flex flex-wrap gap-1.5">
                      <span className="flex items-center gap-1 rounded-md border border-[#dcdfe4] bg-[#f5f5f3] px-2.5 py-1 text-xs text-[#4b515b]">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
                        {rec.max_speed}
                      </span>
                      {rec.cashback && rec.cashback !== 'なし' && (
                        <span className="flex items-center gap-1 rounded-md border border-[#BBF7D0] bg-[#DCFCE7] px-2.5 py-1 text-xs font-semibold text-[#16A34A]">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6"/><path d="M12 12V3"/><path d="m8 7 4-4 4 4"/></svg>
                          キャッシュバック特典あり
                        </span>
                      )}
                    </div>

                    <p className="mb-4 text-sm leading-relaxed text-[#161a21]">
                      {rec.reason}
                    </p>

                    <a
                      href={rec.affiliate_key ? getKaisenLink(rec.affiliate_key) : '#'}
                      target="_blank"
                      rel="nofollow noopener sponsored"
                      onClick={() => track('kaisen_affiliate_click', {
                        name: rec.name,
                        type: rec.type,
                        rank: rec.rank,
                        plan_id: rec.affiliate_key,
                        page_type: 'kaisen_result',
                        is_affiliate: isKaisenAffiliate(rec.affiliate_key),
                      })}
                      className={`flex w-full items-center justify-center rounded-xl py-3 text-[15px] font-bold no-underline transition-all duration-200 hover:brightness-110 ${
                        isTop
                          ? 'text-white'
                          : 'border-2 border-[var(--shu)] bg-white text-[var(--shu)] hover:bg-[var(--shu-soft)]'
                      }`}
                      style={isTop ? { background: 'var(--shu)', minHeight: 48 } : { minHeight: 48 }}
                    >
                      {getKaisenCta(rec.affiliate_key).label} →{isKaisenAffiliate(rec.affiliate_key) && '（PR）'}
                    </a>
                    {getKaisenCta(rec.affiliate_key).note && (
                      <p className="mt-2 text-[11px] leading-relaxed text-[#6b717b]">{getKaisenCta(rec.affiliate_key).note}</p>
                    )}
                    {rec.affiliate_key && getKaisenImpression(rec.affiliate_key) && (
                      <img src={getKaisenImpression(rec.affiliate_key)!} width={1} height={1} alt="" className="pointer-events-none absolute opacity-0" />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <VerifiedNote verifiedAt={oldestVerifiedAt(kaisenPlansData)} style={{ marginBottom: 24 }} />

          {/* Advice */}
          {result.advice && (
            <div className="mb-6 rounded-2xl border border-[#dcdfe4] bg-white p-5">
              <div className="mb-2 flex items-center gap-1.5 text-[13px] font-bold text-[var(--shu)]">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14"/></svg>
                AIからのアドバイス
              </div>
              <p className="text-sm leading-[1.8] text-[#161a21]">
                {result.advice}
              </p>
            </div>
          )}

          {/* Actions */}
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
              onClick={() => { track('kaisen_retry_diagnose'); resetAll(); }}
              className="rounded-[10px] border border-[#dcdfe4] bg-transparent px-6 py-2.5 text-sm font-semibold text-[#4b515b] transition-colors hover:bg-[#f5f5f3]"
              style={{ minHeight: 44 }}
            >
              もう一度診断する
            </button>
            <Link
              href="/smaho"
              className="text-[13px] font-semibold text-[var(--shu)] no-underline transition-opacity hover:opacity-70"
            >
              スマホプラン診断も試す →
            </Link>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  // ── Diagnose ──
  const remaining = QUESTIONS.length - step - 1;
  const percent = Math.round(((step + 1) / QUESTIONS.length) * 100);

  const isPrefectureQuestion = q.key === 'q2_region';
  const filteredOptions = isPrefectureQuestion && prefectureFilter
    ? q.options.filter(o => o.includes(prefectureFilter))
    : q.options;

  return (
    <main className="mx-auto max-w-[560px] px-5 pb-10">
      <LogoHeader compact />
      <div className="text-center"><DiagnoseTabs current="kaisen" onDark={false} /></div>

      <div className="mb-2.5 flex items-center gap-1">
        {QUESTIONS.map((_, i) => (
          <div
            key={i}
            className="h-1.5 flex-1 rounded-[3px] transition-colors duration-300"
            style={{ background: i <= step ? 'var(--shu)' : '#dcdfe4' }}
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
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[13px] font-extrabold tracking-[0.02em] text-white" style={{ background: 'var(--shu)' }}>
          Q{step + 1}
        </span>
        <span className="flex-1">{q.label}</span>
      </h2>

      {isPrefectureQuestion && (
        <div className="mb-3">
          <input
            type="text"
            placeholder="都道府県を検索..."
            value={prefectureFilter}
            onChange={e => setPrefectureFilter(e.target.value)}
            className="w-full rounded-xl border-2 border-[#dcdfe4] bg-white px-4 py-3 text-[15px] text-[#161a21] outline-none placeholder:text-[#ccc] focus:border-[#161a21]"
          />
        </div>
      )}

      <div
        className={`mb-6 ${
          isPrefectureQuestion
            ? 'grid max-h-[400px] grid-cols-[repeat(auto-fill,minmax(130px,1fr))] gap-2.5 overflow-y-auto'
            : 'flex flex-col gap-2.5'
        }`}
      >
        {filteredOptions.map(opt => (
          isPrefectureQuestion ? (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(q.key, opt, q.multi)}
              className={`rounded-xl border-2 px-3 py-2.5 text-center text-sm transition-all duration-150 ${
                isSelected(q.key, opt)
                  ? 'border-[var(--shu)] bg-[var(--shu-soft)] font-semibold text-[var(--shu)]'
                  : 'border-[#dcdfe4] bg-white font-medium text-[#161a21] hover:border-[#161a21] hover:bg-[#f5f5f3]'
              }`}
            >
              {opt}
            </button>
          ) : (
            <OptionButton
              key={opt}
              label={opt}
              selected={isSelected(q.key, opt)}
              multi={q.multi}
              onClick={() => toggle(q.key, opt, q.multi)}
            />
          )
        ))}
      </div>

      {error && <ErrorBanner message={error} />}

      <div className="flex gap-2.5">
        <button
          onClick={handleBack}
          className="shrink-0 rounded-xl border border-[#dcdfe4] bg-transparent px-5 py-3.5 text-[15px] font-semibold text-[#4b515b] transition-colors hover:bg-[#f5f5f3]"
          style={{ minHeight: 52 }}
        >
          {step === 0 ? '← トップへ' : '← 戻る'}
        </button>
        {(q.multi || step === QUESTIONS.length - 1) && (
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
                ? 'var(--shu)'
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
