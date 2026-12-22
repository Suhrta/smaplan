'use client';

import { useEffect, useState } from 'react';

/** 0から目標の数まで数え上げる（診断結果の節約額だけで使う）。読み上げには最終値を渡す。 */
export function CountUp({ value, durationMs = 900 }: { value: number; durationMs?: number }) {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    let raf = 0;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      raf = requestAnimationFrame(() => setShown(value));
      return () => cancelAnimationFrame(raf);
    }
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setShown(Math.round(value * eased));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs]);

  return (
    <>
      <span className="sr-only">{value.toLocaleString()}</span>
      <span aria-hidden="true" style={{ fontVariantNumeric: 'tabular-nums' }}>{shown.toLocaleString()}</span>
    </>
  );
}
