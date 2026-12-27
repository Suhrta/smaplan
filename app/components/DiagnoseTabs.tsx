import Link from 'next/link';
import s from './diagnosetabs.module.css';

// 診断ページ上部の「スマホ／家のネット」タブ。トップの切り替えタブと同じ見た目で、押すともう一方の診断へ移る。
// onDark は見出し（色の背景）の上、それ以外は白い背景の上で使う
export function DiagnoseTabs({ current, onDark = true }: { current: 'smaho' | 'kaisen'; onDark?: boolean }) {
  const tabs = [
    { id: 'smaho', label: 'スマホ', href: '/smaho' },
    { id: 'kaisen', label: '家のネット', href: '/kaisen' },
  ] as const;
  return (
    <nav className={`${s.tabs} ${onDark ? s.dark : s.light}`} aria-label="診断の切り替え">
      {tabs.map(t => (
        <Link key={t.id} href={t.href} className={s.tab} aria-current={t.id === current ? 'page' : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
