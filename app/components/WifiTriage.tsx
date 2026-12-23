import Link from 'next/link';
import { DiagnoseLink } from './DiagnoseLink';
import s from './triage.module.css';

// Wi-Fi・速度系の記事だけに出す「症状から探す」。まず直し方へ案内し、回線側が原因の人だけ診断へ送る
const SYMPTOMS: { slug: string; lead: string; rest: string }[] = [
  { slug: 'wifi-trouble-no-internet', lead: '接続済み', rest: 'なのに使えない' },
  { slug: 'wifi-trouble-one-device', lead: '1台だけ', rest: 'つながらない' },
  { slug: 'wifi-trouble-weak-room', lead: '部屋によって', rest: '弱い' },
  { slug: 'wifi-trouble-slow-night', lead: '夜だけ', rest: '遅い' },
  { slug: 'wifi-trouble-router-lamp', lead: 'ランプ', rest: 'がいつもと違う' },
];
const EXTRA = ['wifi-trouble-fix', 'wifi-trouble-softbank', 'wifi-trouble-docomo', 'wifi-trouble-au', 'hikari-slow-reasons', 'hikari-speed-improve'];

export function hasTriage(slug: string): boolean {
  return EXTRA.includes(slug) || SYMPTOMS.some(x => x.slug === slug);
}

export function WifiTriage({ slug }: { slug: string }) {
  if (!hasTriage(slug)) return null;
  const isSymptom = SYMPTOMS.some(x => x.slug === slug);
  return (
    <nav className={s.box} aria-label="症状から探す">
      <p className={s.title}>{isSymptom ? 'ほかの症状はこちら' : 'いま、どの状態ですか？'}</p>
      {SYMPTOMS.filter(x => x.slug !== slug).map(x => (
        <Link key={x.slug} href={`/blog/${x.slug}`} className={s.row}>
          <span><b>{x.lead}</b>{x.rest}</span><small>直し方</small>
        </Link>
      ))}
      <DiagnoseLink href="/kaisen" slug={slug} placement="triage" className={`${s.row} ${s.line}`}>
        <span><b>何をしても直らない</b></span><small>回線を診断（無料）</small>
      </DiagnoseLink>
    </nav>
  );
}
