import { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { publicApi, type Playlist, type Tag } from '../api/publicApi';
import { colors } from '../styles/colors';

export default function HomeScreen() {
  const router = useRouter();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState<string | null>(null);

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
    <View style={styles.container}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>The DL Gallery</Text>
        <Text style={styles.heroSubtitle}>Deep learning papers, summarized and narrated.</Text>
      </View>

      {/* Tag Filter */}
      {tags.length > 0 && (
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[{ id: 0, name: 'All' }, ...tags]}
          keyExtractor={item => String(item.id)}
          style={styles.tagList}
          contentContainerStyle={{ paddingHorizontal: 16 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => setActiveTag(item.name === 'All' ? null : item.name)}
              style={[
                styles.tagChip,
                (item.name === 'All' ? !activeTag : activeTag === item.name) && styles.tagChipActive,
              ]}
            >
              <Text style={[
                styles.tagChipText,
                (item.name === 'All' ? !activeTag : activeTag === item.name) && styles.tagChipTextActive,
              ]}>
                {item.name}
              </Text>
            </TouchableOpacity>
          )}
        />
      )}

      {/* Playlist List */}
      {loading ? (
        <ActivityIndicator size="large" style={{ marginTop: 32 }} color={colors.ink} />
      ) : (
        <FlatList
          data={playlists}
          keyExtractor={item => String(item.id)}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.card}
              onPress={() => router.push(`/playlists/${item.slug}`)}
            >
              <Text style={styles.cardTitle}>{item.title}</Text>
              {item.description && (
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
              )}
              <View style={styles.cardMeta}>
                {item.tags?.map(t => (
                  <View key={t.id} style={styles.miniTag}>
                    <Text style={styles.miniTagText}>{t.name}</Text>
                  </View>
                ))}
                <Text style={styles.countText}>{item.summaries?.length || 0} summaries</Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  hero: { alignItems: 'center', paddingTop: 32, paddingBottom: 24 },
  heroTitle: { fontFamily: 'serif', fontSize: 32, fontWeight: '700', color: colors.ink },
  heroSubtitle: { fontFamily: 'serif', fontSize: 16, fontStyle: 'italic', color: colors.inkSecondary, marginTop: 4 },
  tagList: { maxHeight: 44, marginBottom: 8 },
  tagChip: {
    paddingHorizontal: 14, paddingVertical: 6, marginRight: 8,
    backgroundColor: colors.surfaceAlt, borderRadius: 2, borderWidth: 1, borderColor: colors.border,
  },
  tagChipActive: { backgroundColor: colors.ink, borderColor: colors.ink },
  tagChipText: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 1, color: colors.inkSecondary },
  tagChipTextActive: { color: colors.white },
  card: {
    backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border,
    borderRadius: 2, padding: 20, marginBottom: 12,
  },
  cardTitle: { fontFamily: 'serif', fontSize: 18, fontWeight: '600', color: colors.ink, marginBottom: 6 },
  cardDesc: { fontSize: 14, color: colors.inkSecondary, lineHeight: 20, marginBottom: 10 },
  cardMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  miniTag: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderRadius: 2, paddingHorizontal: 8, paddingVertical: 2 },
  miniTagText: { fontSize: 10, color: colors.inkSecondary },
  countText: { fontSize: 11, color: colors.muted, marginLeft: 'auto', textTransform: 'uppercase', letterSpacing: 0.5 },
});
