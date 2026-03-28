import { useEffect, useState } from 'react';
import { Spin } from 'antd';
import { publicApi } from '../../api/publicApi';
import PlaylistCard from '../../components/common/PlaylistCard';
import TagChip from '../../components/common/TagChip';
import type { Playlist, Tag } from '../../types';

export default function HomePage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      publicApi.getPlaylists({ size: 12 }),
      publicApi.getTags(),
    ]).then(([playlistRes, tagRes]) => {
      setPlaylists(playlistRes.data.content);
      setTags(tagRes.data);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ paddingTop: 64, paddingBottom: 64 }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: 56 }}>
        <h1 style={{
          fontFamily: "'Lora', serif",
          fontSize: 48,
          fontWeight: 700,
          color: 'var(--ink)',
          letterSpacing: '-0.02em',
          marginBottom: 12,
        }}>
          The DL Gallery
        </h1>
        <p style={{
          fontSize: 18,
          color: 'var(--ink-secondary)',
          fontFamily: "'Lora', serif",
          fontStyle: 'italic',
          marginBottom: 32,
        }}>
          Deep learning papers, summarized and narrated.
        </p>

        {tags.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
            {tags.map(tag => (
              <TagChip key={tag.id} name={tag.name} />
            ))}
          </div>
        )}
      </div>

      {/* Playlist Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large" /></div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
          gap: 16,
        }}>
          {playlists.map(playlist => (
            <PlaylistCard key={playlist.id} playlist={playlist} />
          ))}
        </div>
      )}

      {!loading && playlists.length === 0 && (
        <p style={{ textAlign: 'center', color: 'var(--muted)', fontSize: 15, paddingTop: 32 }}>
          No playlists published yet.
        </p>
      )}
    </div>
  );
}
