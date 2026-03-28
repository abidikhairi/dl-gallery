import { useEffect, useState, useCallback, useRef } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useLocalSearchParams, Stack } from 'expo-router';
import { publicApi, type Summary } from '../../api/publicApi';
import { useExpoSpeech } from '../../hooks/useExpoSpeech';
import { colors } from '../../styles/colors';

const SPEEDS = [1, 1.25, 1.5, 1.75];

export default function SummaryPlayerScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState(0);
  const autoAdvanceRef = useRef(false);

  const handleEnd = useCallback(() => { autoAdvanceRef.current = true; }, []);

  const { isPlaying, rate, setRate, speak, stop } = useExpoSpeech({ onEnd: handleEnd });

  useEffect(() => {
    if (slug) {
      publicApi.getSummary(slug)
        .then(res => setSummary(res.data))
        .finally(() => setLoading(false));
    }
    return () => stop();
  }, [slug]);

  // Auto-advance
  useEffect(() => {
    if (autoAdvanceRef.current && summary) {
      autoAdvanceRef.current = false;
      if (currentSection < summary.sections.length - 1) {
        const timer = setTimeout(() => {
          const next = currentSection + 1;
          setCurrentSection(next);
          speak(summary.sections[next].text);
        }, 600);
        return () => clearTimeout(timer);
      }
    }
  }, [isPlaying, currentSection, summary]);

  const handlePlayPause = () => {
    if (!summary) return;
    if (isPlaying) {
      stop();
    } else {
      speak(summary.sections[currentSection].text);
    }
  };

  const handlePrev = () => {
    if (!summary || currentSection === 0) return;
    stop();
    const prev = currentSection - 1;
    setCurrentSection(prev);
    speak(summary.sections[prev].text);
  };

  const handleNext = () => {
    if (!summary || currentSection >= summary.sections.length - 1) return;
    stop();
    const next = currentSection + 1;
    setCurrentSection(next);
    speak(summary.sections[next].text);
  };

  const handleSelectSection = (index: number) => {
    if (!summary) return;
    stop();
    setCurrentSection(index);
    speak(summary.sections[index].text);
  };

  const cycleSpeed = () => {
    const idx = SPEEDS.indexOf(rate);
    setRate(SPEEDS[(idx + 1) % SPEEDS.length]);
  };

  if (loading) return <ActivityIndicator size="large" style={{ flex: 1 }} color={colors.ink} />;
  if (!summary) return <Text style={{ padding: 16 }}>Summary not found.</Text>;

  const section = summary.sections[currentSection];
  const progress = ((currentSection + 1) / summary.sections.length) * 100;

  return (
    <ScrollView style={styles.container}>
      <Stack.Screen options={{ title: summary.shortTitle || summary.title }} />

      {/* Kicker */}
      {(summary.venue || summary.year) && (
        <Text style={styles.kicker}>
          {[summary.venue, summary.year].filter(Boolean).join(' ')}
        </Text>
      )}

      <Text style={styles.title}>{summary.title}</Text>
      <Text style={styles.authors}>{summary.authors}</Text>

      {/* Tags */}
      <View style={styles.tagsRow}>
        {summary.tags?.map(t => (
          <View key={t} style={styles.tag}>
            <Text style={styles.tagText}>{t}</Text>
          </View>
        ))}
      </View>

      {/* TL;DR */}
      {summary.tldr && (
        <View style={styles.tldr}>
          <Text style={styles.tldrText}>{summary.tldr}</Text>
        </View>
      )}

      {/* Player Card */}
      <View style={styles.player}>
        <Text style={styles.nowPlaying}>NOW PLAYING</Text>
        <Text style={styles.sectionTitle}>{section?.title}</Text>
        {section?.description && (
          <Text style={styles.sectionDesc}>{section.description}</Text>
        )}

        {/* Progress */}
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>
        <View style={styles.progressMeta}>
          <Text style={styles.metaText}>Section {currentSection + 1} of {summary.sections.length}</Text>
          <Text style={styles.metaText}>{Math.round(progress)}%</Text>
        </View>

        {/* Controls */}
        <View style={styles.controls}>
          <TouchableOpacity onPress={handlePrev} disabled={currentSection === 0}>
            <Text style={[styles.controlBtn, currentSection === 0 && styles.controlDisabled]}>⏮</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handlePlayPause} style={styles.playBtn}>
            <Text style={styles.playBtnText}>{isPlaying ? '⏸' : '▶'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={handleNext} disabled={currentSection >= summary.sections.length - 1}>
            <Text style={[styles.controlBtn, currentSection >= summary.sections.length - 1 && styles.controlDisabled]}>⏭</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={cycleSpeed} style={styles.speedBtn}>
            <Text style={styles.speedText}>{rate}×</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Sections List */}
      {summary.sections.map((s, i) => {
        const active = i === currentSection;
        return (
          <TouchableOpacity
            key={i}
            onPress={() => handleSelectSection(i)}
            style={[styles.sectionItem, active && styles.sectionItemActive]}
          >
            <Text style={styles.sectionIndex}>{String(i + 1).padStart(2, '0')}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.sectionItemTitle, active && { fontWeight: '700' }]}>
                {s.title}
                {active && isPlaying && <Text style={{ color: colors.accent }}> ● Playing</Text>}
              </Text>
              {s.description && <Text style={styles.sectionItemDesc}>{s.description}</Text>}
            </View>
          </TouchableOpacity>
        );
      })}

      <View style={{ height: 48 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, padding: 16 },
  kicker: { fontSize: 11, textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: '700', color: colors.accent, marginTop: 8, marginBottom: 4 },
  title: { fontFamily: 'serif', fontSize: 28, fontWeight: '700', color: colors.ink, lineHeight: 34, marginBottom: 6 },
  authors: { fontSize: 13, color: colors.muted, marginBottom: 10 },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 16 },
  tag: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderRadius: 2, paddingHorizontal: 10, paddingVertical: 3 },
  tagText: { fontSize: 11, color: colors.inkSecondary },
  tldr: { borderLeftWidth: 3, borderLeftColor: colors.ink, paddingLeft: 16, marginBottom: 20 },
  tldrText: { fontFamily: 'serif', fontStyle: 'italic', fontSize: 15, color: colors.inkSecondary, lineHeight: 24 },
  player: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 2, padding: 20, marginBottom: 20 },
  nowPlaying: { fontSize: 10, textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: '700', color: colors.muted, marginBottom: 8 },
  sectionTitle: { fontFamily: 'serif', fontSize: 18, fontWeight: '600', color: colors.ink, marginBottom: 4 },
  sectionDesc: { fontSize: 13, color: colors.muted, marginBottom: 12 },
  progressTrack: { height: 2, backgroundColor: colors.border, borderRadius: 1, marginBottom: 8 },
  progressFill: { height: '100%', backgroundColor: colors.ink, borderRadius: 1 },
  progressMeta: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  metaText: { fontSize: 12, color: colors.muted },
  controls: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 20 },
  controlBtn: { fontSize: 22, padding: 8 },
  controlDisabled: { opacity: 0.3 },
  playBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: colors.ink, alignItems: 'center', justifyContent: 'center' },
  playBtnText: { color: colors.white, fontSize: 20 },
  speedBtn: { backgroundColor: colors.surfaceAlt, borderWidth: 1, borderColor: colors.border, borderRadius: 2, paddingHorizontal: 10, paddingVertical: 4 },
  speedText: { fontSize: 12, fontWeight: '600', color: colors.inkSecondary },
  sectionItem: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  sectionItemActive: { borderLeftWidth: 3, borderLeftColor: colors.ink, backgroundColor: colors.surface, paddingLeft: 13 },
  sectionIndex: { fontFamily: 'monospace', fontSize: 13, fontWeight: '600', color: colors.muted, minWidth: 28 },
  sectionItemTitle: { fontSize: 14, fontWeight: '500', color: colors.ink },
  sectionItemDesc: { fontSize: 12, color: colors.muted, marginTop: 2 },
});
