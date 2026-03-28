import { Link } from 'react-router-dom';
import { Tag } from 'antd';
import type { Playlist } from '../../types';

interface Props {
  playlist: Playlist;
}

export default function PlaylistCard({ playlist }: Props) {
  return (
    <Link to={`/playlists/${playlist.slug}`} style={{ textDecoration: 'none' }}>
      <div style={{
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 2,
        padding: '28px 32px',
        transition: 'border-color 0.15s',
        cursor: 'pointer',
      }}
        onMouseEnter={e => (e.currentTarget.style.borderColor = 'var(--ink)')}
        onMouseLeave={e => (e.currentTarget.style.borderColor = 'var(--border)')}
      >
        <h3 style={{
          fontFamily: "'Lora', serif",
          fontSize: 18,
          fontWeight: 600,
          color: 'var(--ink)',
          marginBottom: 8,
        }}>
          {playlist.title}
        </h3>
        {playlist.description && (
          <p style={{
            fontSize: 14,
            color: 'var(--ink-secondary)',
            marginBottom: 12,
            lineHeight: 1.5,
          }}>
            {playlist.description.length > 120
              ? playlist.description.slice(0, 120) + '...'
              : playlist.description}
          </p>
        )}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {playlist.tags?.map(tag => (
            <Tag key={tag.id} style={{
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
              borderRadius: 2,
              fontSize: 11,
            }}>
              {tag.name}
            </Tag>
          ))}
          <span style={{
            fontSize: 11,
            color: 'var(--muted)',
            marginLeft: 'auto',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
          }}>
            {playlist.summaries?.length || 0} summaries
          </span>
        </div>
      </div>
    </Link>
  );
}
