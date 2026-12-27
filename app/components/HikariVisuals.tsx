import { BrandBadge } from './BrandBadge';
import { TrackedLink, TrackedNextLink } from './TrackedLink';
import { getKaisenCta, getKaisenLink, isKaisenAffiliate } from '@/data/kaisenAffiliateLinks';
import { CARRIER_PICKS, HIKARI_FEATURES, HIKARI_ROWS, effectiveMonthly, type HikariFeature } from '@/data/hikariRecommend';
import s from './hikarivisuals.module.css';

const nameOf = (id: string) => HIKARI_ROWS.find(r => r.id === id)!.name;
const yen = (n: number) => `${n.toLocaleString('ja-JP')}円`;

// おすすめ回線の実質月額（料金データから計算。計算できない住まいの種類は出さない）
function EffectivePrice({ id }: { id: string }) {
  const row = HIKARI_ROWS.find(r => r.id === id)!;
  const items = ([['house', '戸建て'], ['mansion', 'マンション']] as const)
    .map(([type, label]) => ({ label, value: effectiveMonthly(row, type) }))
    .filter((x): x is { label: '戸建て' | 'マンション'; value: number } => x.value !== null);
  if (items.length === 0) return null;
  return (
    <span className={s.price}>
      実質月額 {items.map((x, i) => <span key={x.label}>{i > 0 && '・'}{x.label}<b>{yen(x.value)}</b></span>)}
    </span>
  );
}

// 「au・UQモバイル」のような表記を、スマホごとのバッジに分ける
const carriersOf = (label: string) => label.split('・');

// 自作のアイコン（各社のロゴや他サイトの絵は使わない）
export function FeatureIcon({ type }: { type: HikariFeature['icon'] | 'search' }) {
  return (
    <svg viewBox="0 0 40 40" className={s.icon} aria-hidden="true">
      <circle cx="20" cy="20" r="19" fill="var(--paper)" />
      {type === 'yen' && <path d="M13 10l7 10 7-10M20 20v11M14 21h12M14 26h12" fill="none" stroke="var(--shu)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}
      {type === 'gift' && (
        <>
          <rect x="10" y="17" width="20" height="14" rx="2" fill="var(--shu)" />
          <rect x="8" y="13" width="24" height="6" rx="2" fill="var(--shu-dark)" />
          <path d="M20 13v18" stroke="var(--ki)" strokeWidth="3" />
          <path d="M20 13c-3-5-9-4-7 0M20 13c3-5 9-4 7 0" fill="none" stroke="var(--shu-dark)" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {type === 'phone' && (
        <>
          <rect x="13" y="8" width="14" height="24" rx="3" fill="var(--ink)" />
          <rect x="15.5" y="11" width="9" height="16" rx="1" fill="#fff" />
          <path d="M18 20l2 2 4-5" fill="none" stroke="var(--shu)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {type === 'free' && (
        <>
          <path d="M12 10h12l5 5v16H12z" fill="#fff" stroke="var(--ink)" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M16 18h9M16 23h9" stroke="#b8bdc5" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="27" cy="27" r="7" fill="var(--shu)" />
          <path d="M24 30l6-6M24 24l6 6" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" />
        </>
      )}
      {type === 'bolt' && <path d="M22 7L12 22h7l-2 11 11-16h-7z" fill="var(--ki)" stroke="var(--ink)" strokeWidth="2" strokeLinejoin="round" />}
      {type === 'search' && (
        <>
          <path d="M20 8c-5 0-9 4-9 9 0 7 9 15 9 15s9-8 9-15c0-5-4-9-9-9z" fill="var(--shu)" />
          <circle cx="20" cy="17" r="3.5" fill="#fff" />
        </>
      )}
    </svg>
  );
}

// 特徴ごとに、当てはまる回線のバッジを並べた一覧図。バッジを押すと同じページの申込先へ移動する
export function FeatureMap() {
  return (
    <div className={s.features}>
      {HIKARI_FEATURES.filter(f => f.rowIds.length > 0).map(f => (
        <div key={f.id} className={s.feature}>
          <div className={s.featureHead}>
            <FeatureIcon type={f.icon} />
            <div>
              <b>{f.label}</b>
              <small>{f.note}</small>
            </div>
          </div>
          <ul className={s.badges}>
            {f.rowIds.map((id, i) => (
              <li key={id}>
                <a href={`#${id}`} className={s.badgeLink}>
                  {f.icon === 'yen' && <span className={s.rank}>{i + 1}</span>}
                  <BrandBadge name={nameOf(id)} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

// 使っているスマホ → 選ぶ回線 の対応図
export function CarrierMap({ pageType }: { pageType: string }) {
  return (
    <ol className={s.map}>
      {CARRIER_PICKS.map(c => {
        const affiliate = isKaisenAffiliate(c.pickId);
        const cta = getKaisenCta(c.pickId);
        return (
          <li key={c.carrier} className={s.mapRow}>
            <div className={s.from}>
              <span className={s.caption}>使っているスマホ</span>
              <div className={s.chips}>{carriersOf(c.carrier).map(n => <BrandBadge key={n} name={n} size="sm" />)}</div>
            </div>
            <span className={s.nara}>なら</span>
            <div className={s.to}>
              <span className={s.caption}>おすすめの光回線</span>
              <a href={`#${c.pickId}`} className={s.badgeLink}><BrandBadge name={nameOf(c.pickId)} size="lg" /></a>
              <EffectivePrice id={c.pickId} />
              <p>{c.reason}</p>
              {c.alt && <small>{c.alt}</small>}
              <TrackedLink
                href={getKaisenLink(c.pickId)}
                className={s.cta}
                target="_blank"
                rel={affiliate ? 'nofollow noopener sponsored' : 'noopener'}
                event="outbound_cta_click"
                params={{ plan_id: c.pickId, page_type: pageType, is_affiliate: affiliate, placement: 'carrier_map' }}
              >
                {cta.label}{affiliate && '（PR）'}
              </TrackedLink>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

// トップページ用の縮小版。押すと /hikari の対応図へ
export function CarrierMapMini() {
  return (
    <ul className={s.mini}>
      {CARRIER_PICKS.map(c => (
        <li key={c.carrier}>
          <TrackedNextLink href={`/hikari#carrier`} className={s.miniRow} event="home_cta_click" params={{ cta: 'carrier_map', carrier: c.carrier }}>
            <span className={s.miniPair}>
              <span className={s.miniSide}>
                <span className={s.caption}>使っているスマホ</span>
                <span className={s.chips}>{carriersOf(c.carrier).map(n => <BrandBadge key={n} name={n} size="sm" />)}</span>
              </span>
              <span className={s.nara}>なら</span>
              <span className={s.miniSide}>
                <span className={s.caption}>おすすめの光回線</span>
                <BrandBadge name={nameOf(c.pickId)} />
              </span>
            </span>
            <EffectivePrice id={c.pickId} />
            <span className={s.reason}>{c.reason}</span>
            <span className={s.more}>詳しく見る<span aria-hidden="true"> ›</span></span>
          </TrackedNextLink>
        </li>
      ))}
    </ul>
  );
}
