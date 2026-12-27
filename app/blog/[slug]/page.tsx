import { TrackedLink, TrackedNextLink } from '../../components/TrackedLink';
import cmp from '../../components/blogcmp.module.css';
import { YouTubeLite } from '../../components/YouTubeLite';
import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import posts from '@/data/blog-posts.json';
import { SiteHeader } from '../../components/SiteHeader';
import { SiteFooter } from '../../components/SiteFooter';
import { Breadcrumb } from '../../components/Breadcrumb';
import { BlogPlanBox, isKaisenPost } from '../../components/BlogPlanBox';
import { DiagnoseLink } from '../../components/DiagnoseLink';
import { WifiTriage, hasTriage } from '../../components/WifiTriage';

type Post = (typeof posts)[number];

function getImageSrc(post: Post): string {
  const pngPath = resolve(process.cwd(), 'public', 'blog', `${post.slug}.png`);
  if (existsSync(pngPath)) return `/blog/${post.slug}.png`;
  const svgPath = resolve(process.cwd(), 'public', 'blog', `${post.slug}.svg`);
  if (existsSync(svgPath)) return `/blog/${post.slug}.svg`;
  const type = ('type' in post ? (post as Post & { type?: string }).type : undefined) || 'smaho';
  if (type === 'kaisen') return '/blog/fallback-kaisen.svg';
  return '/blog/fallback-smaho.svg';
}

export const dynamicParams = false;

export function generateStaticParams() {
  return posts.map(p => ({ slug: p.slug }));
}

function findPost(slug: string): Post | undefined {
  return posts.find(p => p.slug === slug);
}

function formatDate(iso: string) {
  const [y, m, d] = iso.split('-');
  return `${y}年${Number(m)}月${Number(d)}日`;
}

function readingMinutes(content: string) {
  return Math.max(1, Math.ceil(content.length / 500));
}

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> },
): Promise<Metadata> {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) return {};
  const title = `${post.title} | スマートプラン`;
  const ogImage = getImageSrc(post);
  return {
    title,
    description: post.description,
    alternates: { canonical: `https://smaplan.com/blog/${post.slug}` },
    openGraph: {
      title,
      description: post.description,
      url: `https://smaplan.com/blog/${post.slug}`,
      type: 'article',
      publishedTime: post.publishedAt,
      images: [{ url: ogImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description: post.description,
      images: [ogImage],
    },
  };
}

type Block =
  | { kind: 'h2'; text: string }
  | { kind: 'h3'; text: string }
  | { kind: 'p'; text: string }
  | { kind: 'ul'; items: string[] }
  | { kind: 'compare'; items: { name: string; text: string }[] }
  | { kind: 'ol'; items: string[] }
  | { kind: 'blockquote'; text: string }
  | { kind: 'video'; id: string; title: string; channel: string }
  | { kind: 'shop'; title: string; text: string; links: { label: string; href: string }[] };

function parseMarkdown(md: string): Block[] {
  const lines = md.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;
  let paraBuf: string[] = [];
  const flushPara = () => {
    if (paraBuf.length) {
      blocks.push({ kind: 'p', text: paraBuf.join(' ').trim() });
      paraBuf = [];
    }
  };
  while (i < lines.length) {
    const line = lines[i];
    if (line.trim() === '') {
      flushPara();
      i++;
      continue;
    }
    // 動画：@youtube 動画ID | 動画のタイトル | チャンネル名（公式チャンネルの動画だけを使う）
    const yt = line.match(/^@youtube\s+([\w-]{11})\s*\|\s*(.+?)\s*\|\s*(.+?)\s*$/);
    if (yt) {
      flushPara();
      blocks.push({ kind: 'video', id: yt[1], title: yt[2], channel: yt[3] });
      i++;
      continue;
    }
    // 買い物リンク：@shop 見出し | 説明 | ボタンの文言 > 広告リンクURL | ボタンの文言 > URL …
    // 最初のボタンを目立たせ、残りは条件別の小さいボタンにする。どのボタンにも（PR）を付けて出す
    if (line.startsWith('@shop ')) {
      const parts = line.slice(6).split(' | ').map(t => t.trim());
      const links = parts.slice(2).map(t => {
        const m = t.match(/^(.+?)\s*>\s*(https:\/\/\S+)$/);
        return m ? { label: m[1], href: m[2] } : null;
      });
      if (parts.length >= 3 && links.every(Boolean)) {
        flushPara();
        blocks.push({ kind: 'shop', title: parts[0], text: parts[1], links: links as { label: string; href: string }[] });
        i++;
        continue;
      }
    }
    if (line.startsWith('### ')) {
      flushPara();
      blocks.push({ kind: 'h3', text: line.slice(4).trim() });
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      flushPara();
      blocks.push({ kind: 'h2', text: line.slice(3).trim() });
      i++;
      continue;
    }
    if (line.startsWith('> ')) {
      flushPara();
      const buf: string[] = [];
      while (i < lines.length && lines[i].startsWith('> ')) {
        buf.push(lines[i].slice(2).trim());
        i++;
      }
      blocks.push({ kind: 'blockquote', text: buf.join(' ') });
      continue;
    }
    if (line.startsWith('- ')) {
      flushPara();
      const items: string[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(lines[i].slice(2).trim());
        i++;
      }
      // 全項目が「**名前**：説明」の箇条書きは、名前と説明を分けた比べやすい一覧にする
      // （注意書きが隠れないよう、説明は折りたたまずに全部出す）
      const pairs = items.map(t => t.match(/^\*\*(.+?)\*\*[：:]\s*(.+)$/));
      if (items.length >= 2 && pairs.every(Boolean)) {
        blocks.push({ kind: 'compare', items: pairs.map(m => ({ name: m![1], text: m![2] })) });
      } else {
        blocks.push({ kind: 'ul', items });
      }
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      flushPara();
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s/, '').trim());
        i++;
      }
      blocks.push({ kind: 'ol', items });
      continue;
    }
    paraBuf.push(line.trim());
    i++;
  }
  flushPara();
  return blocks;
}

function renderInline(text: string, keyPrefix: string) {
  const nodes: React.ReactNode[] = [];
  // **太字** と [文言](/blog/...) または [文言](https://...) のリンク
  const re = /\*\*(.+?)\*\*|\[([^\]]+)\]\(((?:\/|https:\/\/)[^)\s]*)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let idx = 0;
  while ((m = re.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    if (m[2]) {
      const href = m[3];
      const linkStyle = { color: 'var(--accent)', fontWeight: 700, textDecoration: 'underline' } as const;
      nodes.push(href.startsWith('/')
        ? <Link key={`${keyPrefix}-l-${idx++}`} href={href} style={linkStyle}>{m[2]}</Link>
        : <a key={`${keyPrefix}-l-${idx++}`} href={href} target="_blank" rel="noopener" style={linkStyle}>{m[2]}</a>);
      last = m.index + m[0].length;
      continue;
    }
    nodes.push(
      <strong
        key={`${keyPrefix}-s-${idx++}`}
        style={{ fontWeight: 700, background: 'linear-gradient(transparent 62%, #ffe98a 62%)' }}
      >
        {m[1]}
      </strong>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

const BLOG_BODY_CSS = `
.sp-blog-body ul, .sp-blog-body ol {
  font-size: 16px;
  line-height: 1.85;
  color: var(--text-main);
  margin: 0 0 24px;
  padding-left: 24px;
}
.sp-blog-body ul li, .sp-blog-body ol li {
  margin-bottom: 8px;
  padding-left: 4px;
}
.sp-blog-body ul li::marker {
  color: var(--accent);
  font-size: 1.1em;
}
.sp-blog-body ol li::marker {
  color: var(--accent);
  font-weight: 700;
}
`;

function renderBlocksWithMidCta(blocks: Block[], midCtaH2Index: number, kaisen: boolean, slug: string) {
  const out: React.ReactNode[] = [];
  let h2Count = 0;
  let ctaInserted = false;
  blocks.forEach((b, i) => {
    if (b.kind === 'h2') {
      h2Count++;
      // Insert mid-CTA before the h2 that comes AFTER the target index
      if (!ctaInserted && midCtaH2Index > 0 && h2Count === midCtaH2Index + 1) {
        out.push(
          <div key={`midcta-${i}`} style={{
            textAlign: 'center',
            margin: '32px 0',
            padding: '16px 12px',
            borderTop: '1px dashed var(--accent-border)',
            borderBottom: '1px dashed var(--accent-border)',
          }}>
            {kaisen ? (
              // 回線の記事は、申込ボタンが並ぶ「光回線おすすめ」へ直接案内する（診断を挟まない）
              <TrackedNextLink
                href="/hikari"
                event="blog_to_hikari"
                params={{ slug, placement: 'mid' }}
                style={{ fontSize: 14, fontWeight: 700, color: 'var(--accent)', textDecoration: 'none' }}
              >
                {hasTriage(slug) ? '直しても毎晩遅いなら、回線の見直しどき。' : '回線選びで迷ったら'}→ <span style={{ textDecoration: 'underline' }}>光回線のおすすめと申込先を見る</span>
              </TrackedNextLink>
            ) : (
              <DiagnoseLink href="/smaho" slug={slug} placement="mid" style={{
                fontSize: 14, fontWeight: 700,
                color: 'var(--accent)',
                textDecoration: 'none',
              }}>
                あなたのスマホ代、最適ですか？→ <span style={{ textDecoration: 'underline' }}>無料で診断する</span>
              </DiagnoseLink>
            )}
          </div>
        );
        ctaInserted = true;
      }
      if (h2Count > 1) {
        out.push(
          <hr
            key={`hr-${i}`}
            style={{
              border: 0,
              borderTop: '1px solid var(--border)',
              margin: '36px 0 0',
            }}
          />
        );
      }
      out.push(
        <h2
          key={i}
          id={`section-${h2Count}`}
          style={{
            fontSize: 24, fontWeight: 800, lineHeight: 1.45,
            margin: '36px 0 18px', color: 'var(--text-main)',
            scrollMarginTop: 16,
          }}
        >
          {b.text}
        </h2>
      );
      return;
    }
    if (b.kind === 'h3') {
      out.push(
        <h3 key={i} style={{
          fontSize: 18, fontWeight: 700, lineHeight: 1.5,
          margin: '28px 0 12px', color: 'var(--text-main)',
          borderBottom: '1px solid var(--border)', paddingBottom: 8,
        }}>
          {b.text}
        </h3>
      );
      return;
    }
    if (b.kind === 'p') {
      out.push(
        <p key={i} style={{
          fontSize: 16, lineHeight: 1.85, color: 'var(--text-main)',
          margin: '0 0 24px',
        }}>
          {renderInline(b.text, `p${i}`)}
        </p>
      );
      return;
    }
    if (b.kind === 'video') {
      out.push(<YouTubeLite key={i} id={b.id} title={b.title} channel={b.channel} slug={slug} />);
      return;
    }
    if (b.kind === 'shop') {
      const [main, ...subs] = b.links;
      const btn = {
        display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center' as const,
        minHeight: 44, padding: '6px 10px', borderRadius: 8, fontWeight: 700, textDecoration: 'none',
      };
      out.push(
        <aside key={i} style={{
          border: '1px solid var(--border)', borderRadius: 10, padding: '14px 16px',
          margin: '0 0 28px', background: 'var(--bg-soft)',
        }}>
          <p style={{ fontSize: 15, fontWeight: 700, margin: '0 0 4px', color: 'var(--text-main)' }}>{b.title}</p>
          <p style={{ fontSize: 13, lineHeight: 1.7, margin: '0 0 12px', color: 'var(--text-muted)' }}>{b.text}</p>
          <TrackedLink
            href={main.href}
            target="_blank"
            rel="nofollow noopener sponsored"
            event="shop_click"
            params={{ blog_slug: slug, label: main.label, position: 1 }}
            style={{ ...btn, background: 'var(--accent)', color: '#fff', fontSize: 14 }}
          >
            {main.label} →（PR）
          </TrackedLink>
          {subs.length > 0 && (
            <>
              <p style={{ fontSize: 12, fontWeight: 700, margin: '12px 0 6px', color: 'var(--text-sub)' }}>条件で絞って探す</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {subs.map((l, j) => (
                  <TrackedLink
                    key={j}
                    href={l.href}
                    target="_blank"
                    rel="nofollow noopener sponsored"
                    event="shop_click"
                    params={{ blog_slug: slug, label: l.label, position: j + 2 }}
                    style={{
                      ...btn, flex: '1 1 140px', fontSize: 13, background: '#fff',
                      color: 'var(--accent)', border: '1px solid var(--accent)',
                    }}
                  >
                    {l.label}<span style={{ fontSize: 11, fontWeight: 400, marginLeft: 2 }}>（PR）</span>
                  </TrackedLink>
                ))}
              </div>
            </>
          )}
        </aside>
      );
      return;
    }
    if (b.kind === 'blockquote') {
      out.push(
        <blockquote key={i} style={{
          borderLeft: '4px solid var(--accent)',
          background: 'var(--accent-light)',
          padding: '14px 18px',
          margin: '0 0 24px',
          fontSize: 16, lineHeight: 1.85,
          color: 'var(--text-main)',
          borderRadius: '0 8px 8px 0',
        }}>
          {renderInline(b.text, `bq${i}`)}
        </blockquote>
      );
      return;
    }
    if (b.kind === 'compare') {
      out.push(
        <ul key={i} className={cmp.list}>
          {b.items.map((it, j) => (
            <li key={j} className={cmp.item}>
              <div className={cmp.row}>
                <span className={cmp.name}>{it.name}</span>
                <span className={cmp.lead}>{renderInline(it.text, `cl${i}-${j}`)}</span>
              </div>
            </li>
          ))}
        </ul>
      );
      return;
    }
    if (b.kind === 'ul') {
      out.push(
        <ul key={i}>
          {b.items.map((it, j) => (
            <li key={j}>{renderInline(it, `li${i}-${j}`)}</li>
          ))}
        </ul>
      );
      return;
    }
    out.push(
      <ol key={i}>
        {b.items.map((it, j) => (
          <li key={j}>{renderInline(it, `li${i}-${j}`)}</li>
        ))}
      </ol>
    );
  });
  return out;
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = findPost(slug);
  if (!post) notFound();

  const blocks = parseMarkdown(post.content);
  const h2List = blocks
    .filter((b): b is Extract<Block, { kind: 'h2' }> => b.kind === 'h2')
    .map((b, i) => ({ id: `section-${i + 1}`, text: b.text }));
  const showToc = h2List.length >= 2;
  const midCtaH2Index = h2List.length >= 3 ? 2 : 0;
  const minutes = readingMinutes(post.content);
  const conclusion = (post as { conclusion?: string[] }).conclusion;
  const updatedAt = (post as Post & { updatedAt?: string }).updatedAt;

  const imageSrc = getImageSrc(post);
  const getCategory = (s: string) => {
    if (hasTriage(s)) return 'wifi';
    if (/hikari|home-router|internet|kaisen/.test(s)) return 'kaisen';
    if (/carrier|ahamo|linemo|uq|ymobile|docomo|sim|mnp|family|switch|new-life/.test(s)) return 'smaho';
    return 'other';
  };
  const kaisen = isKaisenPost(slug);
  const currentCategory = getCategory(slug);
  const others = posts.filter(p => p.slug !== slug);
  const sameCategory = others.filter(p => getCategory(p.slug) === currentCategory);
  const related = sameCategory.length >= 3
    ? sameCategory.slice(0, 3)
    : [...sameCategory, ...others.filter(p => getCategory(p.slug) !== currentCategory)].slice(0, 3);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description,
    datePublished: post.publishedAt,
    dateModified: updatedAt ?? post.publishedAt,
    author: { '@type': 'Organization', name: 'スマートプラン' },
    publisher: {
      '@type': 'Organization',
      name: 'スマートプラン',
      logo: { '@type': 'ImageObject', url: 'https://smaplan.com/og-image.png' },
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://smaplan.com/blog/${post.slug}`,
    },
    // 記事ごとのPNGがあればそれを、なければサイト共通の画像を使う（SVGの共通画像は避ける）
    image: imageSrc.endsWith('.png') ? `https://smaplan.com${imageSrc}` : 'https://smaplan.com/og-image.png',
  };

  return (
    <>
      <SiteHeader />
      <main style={{ maxWidth: 720, margin: '0 auto', padding: '24px 20px 40px' }}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }}
      />
      <style dangerouslySetInnerHTML={{ __html: BLOG_BODY_CSS }} />
      <Breadcrumb items={[
        { label: 'ホーム', href: '/' },
        { label: 'ブログ', href: '/blog' },
        { label: post.title },
      ]} />

      <article>
        {/* タイトルと同じ文字の画像は本文を押し下げるだけなので出さない。画像は共有カード（OGP）と構造化データにだけ使う */}
        <header style={{ marginBottom: 24 }}>
          <h1 style={{
            fontSize: 26, fontWeight: 800, lineHeight: 1.45,
            margin: '0 0 12px', color: 'var(--text-main)',
          }}>
            {post.title}
          </h1>
          <div style={{
            display: 'flex', flexWrap: 'wrap', gap: 14,
            fontSize: 12, color: 'var(--text-muted)',
            marginBottom: 12,
          }}>
            <span>{formatDate(post.publishedAt)}{updatedAt && `（${formatDate(updatedAt)}更新）`}</span>
            <span>約{minutes}分で読めます</span>
          </div>
          <p style={{
            fontSize: 14, color: 'var(--text-sub)', lineHeight: 1.7,
            margin: 0,
          }}>
            {post.description}
          </p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.7, margin: '10px 0 0' }}>
            ※本文の料金は{updatedAt ? `${formatDate(updatedAt)}` : '記事公開'}時点のものです。最新料金は
            <a href="#latest-prices" style={{ color: 'var(--accent)' }}>記事末尾の料金表</a>
            をご確認ください。
          </p>
        </header>

        {conclusion && conclusion.length > 0 && (
          <section className={cmp.concl} aria-label="結論">
            <span className={cmp.conclLabel}>結論</span>
            <ul className={cmp.conclList}>
              {conclusion.map((c, j) => <li key={j}>{c}</li>)}
            </ul>
          </section>
        )}

        <BlogPlanBox slug={slug} title={post.title} content={post.content} variant="top" />

        <WifiTriage slug={slug} />

        {showToc && (
          <aside style={{
            background: 'var(--accent-light)',
            border: '1px solid var(--accent-border)',
            borderRadius: 10,
            padding: '16px 20px',
            margin: '0 0 32px',
          }}>
            <div style={{
              fontSize: 14, fontWeight: 700,
              color: 'var(--text-main)', marginBottom: 10,
              letterSpacing: '0.02em',
            }}>
              この記事でわかること
            </div>
            <ul style={{
              margin: 0, paddingLeft: 20,
              fontSize: 14, lineHeight: 1.8,
              color: 'var(--text-main)',
            }}>
              {h2List.map(h => (
                <li key={h.id} style={{ marginBottom: 4 }}>
                  <a href={`#${h.id}`} style={{
                    color: 'var(--text-main)',
                    textDecoration: 'none',
                  }}>
                    {h.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        <div className="sp-blog-body">
          {renderBlocksWithMidCta(blocks, midCtaH2Index, kaisen, slug)}
        </div>
      </article>

      <BlogPlanBox slug={slug} title={post.title} content={post.content} />

      <aside style={{
        marginTop: 40,
        background: 'var(--accent)',
        color: '#fff',
        padding: '24px 22px',
        borderRadius: 10,
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.9, marginBottom: 8 }}>
          {hasTriage(slug) ? '試しても直らないときは' : '自分にぴったりのプランは？'}
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, lineHeight: 1.5, marginBottom: 16 }}>
          AIがあなたに最適な<br />{kaisen ? 'ネット回線' : 'スマホプラン'}を無料で診断します
        </div>
        <DiagnoseLink
          href={kaisen ? '/kaisen' : '/smaho'}
          slug={slug}
          placement="end"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            padding: '14px 28px', minHeight: 52,
            background: '#fff', color: 'var(--accent)',
            borderRadius: 10, textDecoration: 'none',
            fontSize: 15, fontWeight: 800,
          }}
        >
          あなたに最適なプランを10問で診断 →
        </DiagnoseLink>
      </aside>

      {related.length > 0 && (
        <section style={{ marginTop: 40 }}>
          <h2 style={{
            fontSize: 18, fontWeight: 700, margin: '0 0 12px',
            color: 'var(--text-main)',
          }}>
            関連記事
          </h2>
          <div style={{ display: 'grid', gap: 10 }}>
            {related.map(r => (
              <Link
                key={r.slug}
                href={`/blog/${r.slug}`}
                style={{
                  display: 'block', padding: '12px 14px',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)', borderRadius: 10,
                  textDecoration: 'none', color: 'var(--text-main)',
                }}
              >
                <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4 }}>
                  {formatDate(r.publishedAt)}
                </div>
                <div style={{ fontSize: 14, fontWeight: 700, lineHeight: 1.5 }}>
                  {r.title}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div style={{ textAlign: 'center', marginTop: 32 }}>
        <Link
          href="/blog"
          style={{
            fontSize: 13, color: 'var(--text-sub)', textDecoration: 'none',
          }}
        >
          ← ブログ一覧に戻る
        </Link>
      </div>
      </main>
      <SiteFooter />
    </>
  );
}
