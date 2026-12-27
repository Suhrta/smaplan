import s from './hero.module.css';

// スマホから出た請求書をハサミで切るメインビジュアル。
// 既定のスタイルが「切り終わった状態」で、動きは CSS アニメーションの開始側だけで表現する
export function HeroCut({ word = 'スマホ代、', device = 'phone' }: { word?: string; device?: 'phone' | 'router' }) {
  return (
    <svg className={s.art} viewBox="0 0 900 400" aria-hidden="true" focusable="false">
      {/* スマホ側に残る請求書 */}
      <path d="M654 40H760V180H654Z" fill="#fff" />
      <path d="M654 162H760V180H654Z" fill="#e3e0da" />
      {/* スマホ（¥の画面）／家のネットのときは据え置き型のWi-Fiルーター */}
      <g className={s.phone}>
        <rect x="704" y="-22" width="186" height="350" rx="30" fill="#161a21" />
        <rect x="716" y="-8" width="162" height="322" rx="19" fill="#ffd21f" />
        {device === 'phone' ? (
          <>
            <rect x="770" y="4" width="54" height="13" rx="6.5" fill="#161a21" />
            <path d="M758 106l39 47 39-47M797 153v72M763 172h68M763 198h68" fill="none" stroke="#161a21" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" />
          </>
        ) : (
          <>
            <path d="M742 152a78 78 0 01110 0M762 176a48 48 0 0170 0" fill="none" stroke="#161a21" strokeWidth="17" strokeLinecap="round" />
            <circle cx="797" cy="206" r="13" fill="#161a21" />
            {[766, 797, 828].map(x => <circle key={x} cx={x} cy="282" r="7" fill="#161a21" />)}
          </>
        )}
        <rect x="704" y="30" width="12" height="160" fill="#161a21" />
      </g>
      {/* 切り落とされる請求書 */}
      <g className={s.bill}>
        <path d="M0 40H655V180H0l12-14-12-14 12-14-12-14 12-14-12-14 12-14-12-14 12-14L0 40Z" fill="#fff" />
        <path d="M0 180l12-14H655V180Z" fill="#e3e0da" />
        <text x="26" y="150" className={s.word} fill="#161a21">{word}</text>
      </g>
      <text x="26" y="342" className={`${s.word} ${s.cut}`} fill="#fff">ばっさり。</text>
      {/* ハサミ */}
      <g className={s.scissors}>
        <g className={s.bladeL}>
          <path d="M-9 14L-13-20Q-12-120 3-172Q13-110 11 14Z" fill="#eef0f3" />
          <path d="M3-172Q13-110 11 14L2 14Q6-90 3-172Z" fill="#b9c0ca" />
          <path d="M0 8L24 62" stroke="#161a21" strokeWidth="19" strokeLinecap="round" />
          <ellipse cx="37" cy="92" rx="25" ry="33" fill="none" stroke="#161a21" strokeWidth="15" />
        </g>
        <g className={s.bladeR}>
          <path d="M9 14L13-20Q12-120-3-172Q-13-110-11 14Z" fill="#fff" />
          <path d="M-3-172Q-13-110-11 14L-2 14Q-6-90-3-172Z" fill="#cfd5dd" />
          <path d="M0 8L-24 62" stroke="#161a21" strokeWidth="19" strokeLinecap="round" />
          <ellipse cx="-37" cy="92" rx="25" ry="33" fill="none" stroke="#161a21" strokeWidth="15" />
        </g>
        <circle r="13" fill="#161a21" />
      </g>
    </svg>
  );
}
