'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';

type Props = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

/**
 * 子要素を、画面に入ったときに上から順にふわっと出す。
 * 最初は隠して描画し、画面に入ったら rv-in で表示する。
 * JSが無い環境は layout.tsx の noscript、動きを減らす設定の端末は globals.css で常に表示。
 */
export function Reveal({ children, className = '', style }: Props) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.classList.add('rv-in');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      show();
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        if (entries.some(e => e.isIntersecting)) {
          show();
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`rv rv-wait ${className}`} style={style}>
      {children}
    </div>
  );
}
