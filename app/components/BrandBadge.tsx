import { badgeLabel, brandColor } from '@/lib/brands';
import s from './brandbadge.module.css';

// 社名のバッジ。色の印＋社名の文字だけで作る（ロゴ画像は使わない）
export function BrandBadge({ name, size = 'md', className }: { name: string; size?: 'sm' | 'md' | 'lg'; className?: string }) {
  return (
    <span className={`${s.badge} ${s[size]} ${className ?? ''}`}>
      <i className={s.dot} style={{ background: brandColor(name) }} aria-hidden="true" />
      {badgeLabel(name)}
    </span>
  );
}
