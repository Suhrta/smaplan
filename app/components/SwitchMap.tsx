import plans from '@/data/plans.json';
import { SWITCH_PICKS } from '@/data/switchPicks';
import { BrandBadge } from './BrandBadge';
import { TrackedNextLink } from './TrackedLink';
import s from './hikarivisuals.module.css';

const planOf = (id: string) => plans.find(p => p.id === id)!;
const gbLabel = (p: (typeof plans)[number]) =>
  p.data_gb === 999 ? '無制限' : `${p.plan_name.includes('目安') ? '約' : ''}${p.data_gb}GB`;

// 今のスマホ → 同じ回線の安いブランド の対応図。料金は割引前の月額
export function SwitchMap({ pageType }: { pageType: string }) {
  return (
    <ul className={`${s.mini} ${s.switch}`}>
      {SWITCH_PICKS.map(c => (
        <li key={c.from} className={s.miniRow}>
          <span className={s.miniPair}>
            <span className={s.miniSide}>
              <span className={s.caption}>今のスマホ</span>
              <BrandBadge name={c.from} size="sm" />
            </span>
            <span className={s.nara}>なら</span>
            <span className={s.miniSide}>
              <span className={s.caption}>安くなる乗り換え先</span>
              <span className={s.chips}>{c.planIds.map(id => <BrandBadge key={id} name={planOf(id).carrier} />)}</span>
            </span>
          </span>
          <span className={s.price}>
            月額{' '}
            {c.planIds.map((id, i) => {
              const p = planOf(id);
              return (
                <span key={id}>
                  {i > 0 && '・'}{p.carrier.replace(/（.*/, '')} {gbLabel(p)}<b>{p.monthly_cost.toLocaleString('ja-JP')}円</b>
                  {p.plan_name.includes('365日') && <small className={s.priceNote}>（年一括払いの月割り）</small>}
                </span>
              );
            })}
          </span>
          <span className={s.reason}>{c.reason}</span>
          <TrackedNextLink
            href={`/carrier/${c.planIds[0]}`}
            className={s.more}
            event="switch_map_click"
            params={{ page_type: pageType, from: c.from, plan_id: c.planIds[0] }}
          >
            詳しく見る<span aria-hidden="true"> ›</span>
          </TrackedNextLink>
        </li>
      ))}
    </ul>
  );
}
