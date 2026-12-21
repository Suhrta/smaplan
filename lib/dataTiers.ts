import plans from '@/data/plans.json';

export type MobilePlan = (typeof plans)[number];
export type DataTier = { slug: string; label: string; heading: string; match: (gb: number) => boolean };

// データ容量帯の定義。トップの料金表と /smaho/data/[gb] で共有する（999 は無制限）
export const DATA_TIERS: DataTier[] = [
  { slug: '3gb', label: '3GB', heading: '3GB', match: g => g <= 3 },
  { slug: '5gb', label: '5GB', heading: '5GB前後', match: g => g >= 4 && g <= 7 },
  { slug: '10gb', label: '10GB', heading: '10GB前後', match: g => g >= 8 && g <= 14 },
  { slug: '20gb', label: '20GB', heading: '20GB前後', match: g => g >= 15 && g <= 25 },
  { slug: '30gb', label: '30GB', heading: '30GB前後', match: g => g >= 26 && g <= 45 },
  { slug: '50gb', label: '50GB以上', heading: '50GB以上の大容量', match: g => g >= 46 && g !== 999 },
  { slug: 'unlimited', label: 'データ無制限', heading: 'データ無制限', match: g => g === 999 },
];

export function rankedPlans(tier: DataTier): MobilePlan[] {
  return plans
    .filter(p => tier.match(p.data_gb))
    // 割引後の最安値は条件付きなので、順位は通常の月額料金で決める
    .sort((a, b) => a.monthly_cost - b.monthly_cost);
}
