import Link from 'next/link';
import { DiagnoseLink } from './DiagnoseLink';
import s from './triage.module.css';

// Wi-Fi・速度系の記事だけに出す「症状から探す」。まず直し方へ案内し、回線側が原因の人だけ診断へ送る
const TARGETS: Record<string, { device: string; room: string }> = {
  'wifi-trouble-fix': { device: '#section-2', room: '#section-3' },
  'hikari-slow-reasons': { device: '/blog/wifi-trouble-fix#section-2', room: '#section-2' },
  'hikari-speed-improve': { device: '#section-4', room: '#section-2' },
};

export function hasTriage(slug: string): boolean {
  return slug in TARGETS;
}

export function WifiTriage({ slug }: { slug: string }) {
  const t = TARGETS[slug];
  if (!t) return null;
  return (
    <nav className={s.box} aria-label="症状から探す">
      <p className={s.title}>いま、どの状態ですか？</p>
      <Link href={t.device} className={s.row}>
        <span><b>1台だけ</b>つながらない</span><small>端末の直し方</small>
      </Link>
      <Link href={t.room} className={s.row}>
        <span><b>部屋によって</b>弱い</span><small>置き場所の直し方</small>
      </Link>
      <DiagnoseLink href="/kaisen" slug={slug} placement="triage" className={`${s.row} ${s.line}`}>
        <span><b>毎晩遅い・再起動しても直らない</b></span><small>回線を診断（無料）</small>
      </DiagnoseLink>
    </nav>
  );
}
