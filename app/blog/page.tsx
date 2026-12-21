import type { Metadata } from 'next';
import Link from 'next/link';
import posts from '@/data/blog-posts.json';
import { SiteHeader } from '../components/SiteHeader';
import { SiteFooter } from '../components/SiteFooter';
import { isKaisenPost } from '../components/BlogPlanBox';
import { Breadcrumb } from '../components/Breadcrumb';


// 記事の種類がひと目で分かる目印（回線＝家、スマホ＝端末）
function PostIcon({ kaisen }: { kaisen: boolean }) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" style={{ flexShrink: 0, borderRadius: 8, background: kaisen ? 'var(--ink)' : 'var(--ki)' }}>
      {kaisen ? (
        <><path d="M17 31h30v20H17z" fill="#fff" /><path d="M32 13l22 19H10z" fill="var(--shu)" /><path d="M27 38h10v13H27z" fill="var(--ink)" /></>
      ) : (
        <><rect x="20" y="10" width="24" height="44" rx="5" fill="var(--ink)" /><rect x="23" y="16" width="18" height="30" rx="2" fill="#fff" /><path d="M27 23l5 6 5-6M32 29v10M27 31h10M27 35h10" fill="none" stroke="var(--shu)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></>
      )}
    </svg>
  );
}

export const metadata: Metadata = {
  title: 'ブログ｜スマホ料金・節約・乗り換えの最新情報 | スマートプラン',
  description: 'スマホ料金の節約術、格安SIMへの乗り換え手順、キャリア比較など、スマホ料金にまつわる役立つ記事をまとめています。',
  alternates: { canonical: 'https://smaplan.com/blog' },
  openGraph: {
    title: 'ブログ｜スマホ料金・節約・乗り換えの最新情報 | スマートプラン',
    description: 'スマホ料金にまつわる役立つ記事をまとめています。',
    url: 'https://smaplan.com/blog',
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ブログ｜スマホ料金・節約・乗り換えの最新情報 | スマートプラン',
    description: 'スマホ料金にまつわる役立つ記事をまとめています。',
    images: ['/og-image.png'],
  },
};

function formatDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${y}年${Number(m)}月${Number(d)}日`;
}

const collectionJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: 'ブログ｜スマホ料金・節約・乗り換えの最新情報',
  url: 'https://smaplan.com/blog',
  description: 'スマホ料金の節約術、格安SIMへの乗り換え手順、キャリア比較など、役立つ記事をまとめています。',
  publisher: { '@type': 'Organization', name: 'スマートプラン' },
};

export default function BlogIndexPage() {
  // 重複スラッグは先頭の記事だけが表示されるため、一覧も揃える
  const sorted = posts.filter((p, i) => posts.findIndex(q => q.slug === p.slug) === i).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return (
    <>
      <SiteHeader />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 20px 40px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <Breadcrumb items={[
        { label: 'ホーム', href: '/' },
        { label: 'ブログ' },
      ]} />

      <h1 style={{
        fontSize: 26, fontWeight: 800, lineHeight: 1.4,
        margin: '0 0 8px', color: 'var(--text-main)',
      }}>
        ブログ
      </h1>
      <p style={{
        fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.7,
        margin: '0 0 24px',
      }}>
        スマホ料金の節約術や乗り換え手順、キャリア比較など、役立つ記事をまとめています。
      </p>

      <div style={{ display: 'grid', gap: 12 }}>
        {sorted.map(post => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
              background: 'var(--bg-card)',
              border: '1px solid var(--border)', borderRadius: 10,
              textDecoration: 'none', color: 'var(--text-main)',
            }}
          >
            <PostIcon kaisen={isKaisenPost(post.slug)} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                {formatDate(post.publishedAt)}
              </div>
              <div style={{
                fontSize: 16, fontWeight: 700, lineHeight: 1.45,
                marginBottom: 6, color: 'var(--text-main)',
              }}>
                {post.title}
              </div>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Link
          href="/smaho"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            padding: '14px 32px', minHeight: 52,
            background: 'var(--accent)', color: '#fff',
            borderRadius: 10, textDecoration: 'none',
            fontSize: 16, fontWeight: 700,
          }}
        >
          AI診断を試す →
        </Link>
      </div>
      </main>
      <SiteFooter />
    </>
  );
}
