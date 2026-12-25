import Link from 'next/link';
import { CONTACT_FORM_URL } from '@/lib/site';
import s from './site.module.css';

export function SiteFooter() {
  return (
    <footer className={s.footer}>
      <div className={s.footerInner}>
        <div>
          <div className={s.footerName}>スマートプラン</div>
          <p>スマホとネット回線の料金を、公式情報をもとに比べるサイトです。</p>
        </div>
        <nav aria-label="料金を比べる">
          <Link href="/carriers">スマホ料金プラン一覧</Link>
          <Link href="/smaho">スマホ診断</Link>
          <Link href="/kaisen">回線診断</Link>
          <Link href="/hikari">光回線おすすめ</Link>
          <Link href="/blog">ブログ</Link>
        </nav>
        <nav aria-label="サイトについて">
          <Link href="/legal/about">運営者情報</Link>
          <a href={CONTACT_FORM_URL} target="_blank" rel="noopener noreferrer">お問い合わせ</a>
          <Link href="/legal/privacy">プライバシーポリシー</Link>
          <Link href="/legal/terms">利用規約</Link>
        </nav>
      </div>
      <div className={s.footerNote}>
        <span>本サイトはアフィリエイト広告（PR）を含みます。掲載情報は各事業者の公開情報に基づきます。</span>
        <span>&copy; SmartPlan</span>
      </div>
    </footer>
  );
}
