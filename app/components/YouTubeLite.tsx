'use client';

import { useState } from 'react';
import { track } from '@/lib/analytics';

type Props = { id: string; title: string; channel: string; slug: string };

/**
 * 軽いYouTube埋め込み：最初はサムネイル画像だけを出し、押したときに動画を読み込む。
 * 動画は youtube-nocookie.com から読み込む（再生するまでYouTubeのCookieを使わない）。
 */
export function YouTubeLite({ id, title, channel, slug }: Props) {
  const [playing, setPlaying] = useState(false);

  return (
    <figure style={{ margin: '0 0 28px' }}>
      <div style={{ position: 'relative', aspectRatio: '16 / 9', borderRadius: 10, overflow: 'hidden', background: '#000' }}>
        {playing ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
            title={title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
          />
        ) : (
          <button
            type="button"
            onClick={() => {
              setPlaying(true);
              track('video_play', { video_id: id, slug });
            }}
            aria-label={`動画を再生：${title}`}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', padding: 0, border: 0, cursor: 'pointer', background: '#000' }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- YouTubeのサムネイルを直接表示 */}
            <img
              src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`}
              alt=""
              loading="lazy"
              style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }}
            />
            <span
              aria-hidden="true"
              style={{
                position: 'absolute', left: '50%', top: '50%', width: 68, height: 48, marginLeft: -34, marginTop: -24,
                borderRadius: 12, background: '#e00', display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}
            >
              <span style={{ width: 0, height: 0, marginLeft: 4, borderLeft: '18px solid #fff', borderTop: '11px solid transparent', borderBottom: '11px solid transparent' }} />
            </span>
          </button>
        )}
      </div>
      <figcaption style={{ marginTop: 8, fontSize: 13, lineHeight: 1.6, color: 'var(--text-sub)' }}>
        <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>{title}</span>
        <br />
        {channel}（YouTube）
      </figcaption>
    </figure>
  );
}
