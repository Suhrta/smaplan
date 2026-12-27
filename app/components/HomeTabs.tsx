'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { HeroCut } from './HeroCut';
import { TrackedNextLink } from './TrackedLink';
import { track } from '@/lib/analytics';
import s from '../home.module.css';

type Tab = 'smaho' | 'net';

// トップ上部の「スマホ／家のネット」切り替え。
// 両方の中身はHTMLに入れたまま（検索エンジン向け）、表示だけを切り替える。
// smaplan.com/#net で家のネットのタブを直接開ける
const TABS: Array<{ id: Tab; label: string; word: string; cta: { href: string; label: string }; sub: { href: string; label: string } }> = [
  { id: 'smaho', label: 'スマホ', word: 'スマホ代、', cta: { href: '/smaho?start=1', label: '10問で無料診断' }, sub: { href: '#switch', label: '安くなる乗り換え先' } },
  { id: 'net', label: '家のネット', word: 'ネット代、', cta: { href: '/kaisen?start=1', label: '10問で回線診断' }, sub: { href: '#net-features', label: 'おすすめを見る' } },
];

export function HomeTabs({ smaho, net }: { smaho: ReactNode; net: ReactNode }) {
  const [tab, setTab] = useState<Tab>('smaho');

  useEffect(() => {
    // #net か、家のネット側にある見出しへのリンク（例: #lines）で開いたら家のネットを表示する
    const sync = () => {
      const hash = window.location.hash;
      if (!hash) return;
      if (hash === '#smaho') { setTab('smaho'); return; }
      const target = document.getElementById(decodeURIComponent(hash.slice(1)));
      const inNet = hash === '#net' || !!target?.closest('#panel-net');
      setTab(inNet ? 'net' : 'smaho');
      // 隠れていた見出しへは、表示を切り替えてからスクロールする
      if (target && hash !== '#net') requestAnimationFrame(() => target.scrollIntoView());
    };
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const choose = (next: Tab) => {
    if (next === tab) return;
    setTab(next);
    track('home_tab_click', { tab: next });
    // 戻るボタンの履歴を増やさずに、共有できるURLにする
    window.history.replaceState(null, '', next === 'net' ? '#net' : window.location.pathname + window.location.search);
  };

  const current = TABS.find(t => t.id === tab)!;

  return (
    <>
      <section className={`${s.hero} ${tab === 'net' ? s.netTheme : ''}`}>
        <div className={s.heroInner}>
          <div className={s.tabs} role="tablist" aria-label="見直すもの">
            {TABS.map(t => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                className={s.tab}
                onClick={() => choose(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className={s.heroBody}>
            <HeroCut key={current.id} word={current.word} device={current.id === 'net' ? 'router' : 'phone'} />
            <div className={s.ctas} id="service">
              <TrackedNextLink href={current.cta.href} className={`${s.btn} ${s.heroMain}`} event="home_cta_click" params={{ cta: current.id, position: 'hero' }}>
                {current.cta.label}<span aria-hidden="true">→</span>
              </TrackedNextLink>
              <a href={current.sub.href} className={`${s.btn} ${s.heroSub}`}>{current.sub.label}<span aria-hidden="true">↓</span></a>
            </div>
          </div>
        </div>
      </section>
      <div id="panel-smaho" role="tabpanel" aria-labelledby="tab-smaho" hidden={tab !== 'smaho'}>{smaho}</div>
      <div id="panel-net" role="tabpanel" aria-labelledby="tab-net" hidden={tab !== 'net'} className={s.netTheme}>{net}</div>
    </>
  );
}
