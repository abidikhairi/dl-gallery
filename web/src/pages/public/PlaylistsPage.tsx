import { useEffect, useState } from 'react';
import { Spin } from 'antd';
import { publicApi } from '../../api/publicApi';
import PlaylistCard from '../../components/common/PlaylistCard';
import TagChip from '../../components/common/TagChip';
import type { Playlist, Tag } from '../../types';

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    publicApi.getTags().then(res => setTags(res.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    publicApi.getPlaylists({ size: 50, tag: activeTag || undefined })
      .then(res => setPlaylists(res.data.content))
      .finally(() => setLoading(false));
  }, [activeTag]);

  return (
    <div style={{ paddingTop: 40, paddingBottom: 64 }}>
      <h1 style={{
        fontFamily: "'Lora', serif",
        fontSize: 32,
        fontWeight: 700,
        color: 'var(--ink)',
        marginBottom: 24,
      }}>
        Playlists
      </h1>

      {tags.length > 0 && (
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 32, overflowX: 'auto' }}>
          <TagChip
            name="All"
            active={!activeTag}
            onClick={() => setActiveTag(null)}
          />
          {tags.map(tag => (
            <TagChip
              key={tag.id}
              name={tag.name}
              active={activeTag === tag.name}
              onClick={() => setActiveTag(activeTag === tag.name ? null : tag.name)}
            />
          ))}
        </div>
      )}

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
    </div>
  );
}
