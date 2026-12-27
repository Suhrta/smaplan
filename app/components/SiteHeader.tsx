'use client';

import { useState } from 'react';
import Link from 'next/link';
import s from './site.module.css';

const NAV = [
  { href: '/carriers', label: 'スマホ料金一覧' },
  { href: '/smaho', label: 'スマホ診断' },
  { href: '/kaisen', label: '回線診断' },
  { href: '/blog', label: 'ブログ' },
];

function AffiliateDisclosure() {
  return (
    <div className={s.pr}>
      本サイトはアフィリエイト広告（PR）を含みます。
      <Link href="/legal/about">運営者情報</Link>
    </div>
  );
}

function Logo() {
  return (
    <Link href="/" className={s.logo}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true">
        {/* サイトのロゴは、家のネット（青）のページでも朱色のまま */}
        <rect width="26" height="26" rx="5" fill="#cf3412" />
        <path d="M7 6.5l6 7 6-7M13 13.5v7M8 14h10M8 17.5h10" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      スマートプラン
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className={s.header}>
      <AffiliateDisclosure />
      <div className={s.bar}>
        <Logo />
        <nav aria-label="グローバル" className={s.nav}>
          {NAV.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}
        </nav>
        <button type="button" className={s.menuButton} onClick={() => setOpen(!open)} aria-label="メニュー" aria-expanded={open}>
          <svg width="22" height="22" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            {open ? <path d="M4 4l12 12M16 4L4 16" /> : <path d="M3 5h14M3 10h14M3 15h14" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav aria-label="メニュー" className={s.menu}>
          {NAV.map(n => <Link key={n.href} href={n.href} onClick={() => setOpen(false)}>{n.label}</Link>)}
        </nav>
      )}
    </header>
  );
}

export function LogoHeader({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <AffiliateDisclosure />
      <div className={`text-center ${compact ? 'py-5' : 'py-7'}`}>
        <Logo />
      </div>
    </>
  );
}
