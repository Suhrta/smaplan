import s from './proscons.module.css';

type Props = {
  title: string;
  kind: 'merit' | 'demerit';
  points?: string[];
  details: string[];
};

/** メリット・デメリット：短い見出しだけを並べ、タップで詳しい説明を開く。見出しが無いデータは説明をそのまま出す。 */
export function ProsCons({ title, kind, points, details }: Props) {
  const icon = kind === 'merit' ? '✓' : '!';
  const hasPoints = points && points.length === details.length;
  return (
    <section className={s.section}>
      <h2 className={s.h2}>{title}</h2>
      <ul className={s.list}>
        {details.map((d, i) => (
          <li key={i} className={s.item}>
            {hasPoints ? (
              <details className={s.details}>
                <summary className={s.summary}>
                  <span className={`${s.icon} ${s[kind]}`} aria-hidden="true">{icon}</span>
                  <span className={s.point}>{points[i]}</span>
                  <span className={s.chev} aria-hidden="true" />
                </summary>
                <p className={s.body}>{d}</p>
              </details>
            ) : (
              <div className={s.summary}>
                <span className={`${s.icon} ${s[kind]}`} aria-hidden="true">{icon}</span>
                <span className={s.plain}>{d}</span>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
