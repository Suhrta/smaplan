import { Fragment } from 'react';

// 大きな文字だとカンマが目立ちすぎるので、カンマだけ小さく組む
export function Yen({ value }: { value: number }) {
  const [head, ...rest] = value.toLocaleString('ja-JP').split(',');
  return (
    <>
      {head}
      {rest.map((part, i) => (
        <Fragment key={i}>
          <span style={{ margin: '0 0.05em 0 0.03em', fontSize: '0.55em', fontWeight: 600, letterSpacing: 0 }}>,</span>
          {part}
        </Fragment>
      ))}
    </>
  );
}
