import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { publicApi, type Playlist } from '../../api/publicApi';
import { colors } from '../../styles/colors';

export default function PlaylistDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (slug) {
      publicApi.getPlaylist(slug)
        .then(res => setPlaylist(res.data))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} color={colors.ink} />;
  if (!playlist) return <Text style={{ padding: 16 }}>Playlist not found.</Text>;

  const sorted = [...(playlist.summaries || [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: playlist.title }} />

      <FlatList
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>{playlist.title}</Text>
            {playlist.description && (
              <Text style={styles.description}>{playlist.description}</Text>
            )}
            <View style={styles.tagsRow}>
              {playlist.tags?.map(t => (
                <View key={t.id} style={styles.tag}>
                  <Text style={styles.tagText}>{t.name}</Text>
                </View>
              ))}
            </View>
          </View>
        }
        data={sorted}
        keyExtractor={item => String(item.summary.id)}
        renderItem={({ item, index }) => (
          <TouchableOpacity
            style={styles.item}
            onPress={() => router.push(`/summaries/${item.summary.slug}`)}
          >
            <Text style={styles.itemIndex}>{String(index + 1).padStart(2, '0')}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.itemTitle}>
                {item.summary.shortTitle || item.summary.title}
              </Text>
              <Text style={styles.itemMeta}>
                {item.summary.authors}
                {item.summary.venue && ` · ${item.summary.venue}`}
                {item.summary.year && ` ${item.summary.year}`}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  header: { padding: 16, paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  title: { fontFamily: 'serif', fontSize: 28, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  description: { fontSize: 15, color: colors.inkSecondary, lineHeight: 22, marginBottom: 12 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  tag: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderRadius: 2, paddingHorizontal: 10, paddingVertical: 3 },
  tagText: { fontSize: 11, color: colors.inkSecondary },
  item: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 12,
    paddingHorizontal: 16, paddingVertical: 14,
    borderBottomWidth: 1, borderBottomColor: colors.border,
  },
  itemIndex: { fontFamily: 'monospace', fontSize: 14, fontWeight: '600', color: colors.muted, minWidth: 28 },
  itemTitle: { fontSize: 15, fontWeight: '600', color: colors.ink },
  itemMeta: { fontSize: 13, color: colors.muted, marginTop: 2 },
});
