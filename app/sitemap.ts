import type { MetadataRoute } from 'next';
import plans from '@/data/plans.json';
import kaisenPlans from '@/data/kaisen-plans.json';
import kaisenContents from '@/data/kaisen-contents.json';
import { HIKARI_UPDATED_AT } from '@/data/hikariRecommend';
import posts from '@/data/blog-posts.json';

const baseUrl = 'https://smaplan.com';

// 実ページが生成されている回線プランのみ（kaisen-contents にあるもの）。
// これを絞らないと、ページ未生成のIDがsitemapに載って404になる
const kaisenIdsWithPage = new Set(Object.keys(kaisenContents));

// データ容量別「最安」ページ（/smaho/data/[gb]）。app/smaho/data/[gb]/page.tsx の TIERS と一致させる
const dataTierSlugs = ['3gb', '5gb', '10gb', '20gb', '30gb', '50gb', 'unlimited'];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: `${baseUrl}/`, lastModified: now, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${baseUrl}/smaho`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/kaisen`, lastModified: now, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/hikari`, lastModified: new Date(HIKARI_UPDATED_AT), changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/carriers`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/blog`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${baseUrl}/legal/privacy`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/terms`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${baseUrl}/legal/about`, lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    ...plans.map(p => ({
      url: `${baseUrl}/carrier/${p.id}`,
      lastModified: now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...kaisenPlans
      .filter(p => kaisenIdsWithPage.has(p.id))
      .map(p => ({
        url: `${baseUrl}/kaisen/${p.id}`,
        lastModified: now,
        changeFrequency: 'monthly' as const,
        priority: 0.7,
      })),
    ...posts.filter((p, i) => posts.findIndex(q => q.slug === p.slug) === i).map(p => ({
      url: `${baseUrl}/blog/${p.slug}`,
      lastModified: new Date((p as { updatedAt?: string }).updatedAt ?? p.publishedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...dataTierSlugs.map(slug => ({
      url: `${baseUrl}/smaho/data/${slug}`,
      lastModified: now,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
  ];
}
