'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { track } from '@/lib/analytics';

const FROM_KEY = 'diagnose_from';

// 記事から診断への導線。どの記事のどの場所から来たかを、診断開始の計測まで引き継ぐ
export function DiagnoseLink({
  href, slug, placement, className, style, children,
}: {
  href: '/smaho' | '/kaisen';
  slug: string;
  placement: string;
  className?: string;
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      style={style}
      onClick={() => {
        track('blog_to_diagnose', { slug, placement, target: href });
        try { sessionStorage.setItem(FROM_KEY, `${slug}:${placement}`); } catch { /* ignore */ }
      }}
    >
      {children}
    </Link>
  );
}

// 診断開始時に1回だけ読み出す（読んだら消す）
export function takeDiagnoseFrom(): string {
  try {
    const from = sessionStorage.getItem(FROM_KEY);
    sessionStorage.removeItem(FROM_KEY);
    return from ?? 'direct';
  } catch {
    return 'direct';
  }
}
