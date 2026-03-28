import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Spin, Tag } from 'antd';
import { publicApi } from '../../api/publicApi';
import type { Playlist } from '../../types';

export default function PlaylistDetailPage() {
  const { slug } = useParams();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      publicApi.getPlaylist(slug)
        .then(res => setPlaylist(res.data))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) return <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large" /></div>;
  if (!playlist) return <p>Playlist not found.</p>;

  const sortedSummaries = [...(playlist.summaries || [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div style={{ paddingTop: 40, paddingBottom: 64, maxWidth: 720, margin: '0 auto' }}>
      <Link to="/playlists" style={{
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        fontWeight: 600,
        color: 'var(--muted)',
      }}>
        ← All playlists
      </Link>

      <h1 style={{
        fontFamily: "'Lora', serif",
        fontSize: 32,
        fontWeight: 700,
        marginTop: 16,
        marginBottom: 8,
      }}>
        {playlist.title}
      </h1>

      {playlist.description && (
        <p style={{ fontSize: 15, color: 'var(--ink-secondary)', marginBottom: 16, lineHeight: 1.6 }}>
          {playlist.description}
        </p>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
        {playlist.tags?.map(tag => (
          <Tag key={tag.id} style={{
            background: 'var(--surface-alt)',
            border: '1px solid var(--border)',
            borderRadius: 2,
          }}>
            {tag.name}
          </Tag>
        ))}
      </div>

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 24 }}>
        {sortedSummaries.map((item, index) => (
          <Link
            key={item.summary.id}
            to={`/summaries/${item.summary.slug}`}
            style={{ textDecoration: 'none', display: 'block' }}
          >
            <div style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 16,
              padding: '16px 0',
              borderBottom: '1px solid var(--border)',
              transition: 'background 0.1s',
            }}
              onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface)')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >
              <span style={{
                fontSize: 14,
                fontWeight: 600,
                color: 'var(--muted)',
                minWidth: 28,
                fontFamily: "'JetBrains Mono', monospace",
              }}>
                {String(index + 1).padStart(2, '0')}
              </span>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>
                  {item.summary.shortTitle || item.summary.title}
                </div>
                <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                  {item.summary.authors}
                  {item.summary.venue && ` · ${item.summary.venue}`}
                  {item.summary.year && ` ${item.summary.year}`}
                </div>
                {item.summary.tags?.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, marginTop: 6, flexWrap: 'wrap' }}>
                    {item.summary.tags.map(t => (
                      <Tag key={t} style={{
                        background: 'var(--surface-alt)',
                        border: '1px solid var(--border)',
                        borderRadius: 2,
                        fontSize: 10,
                        lineHeight: '18px',
                        padding: '0 6px',
                      }}>
                        {t}
                      </Tag>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
