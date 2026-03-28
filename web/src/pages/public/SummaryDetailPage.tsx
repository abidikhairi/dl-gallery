import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Spin, Tag } from 'antd';
import { publicApi } from '../../api/publicApi';
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis';
import AudioPlayer from '../../components/player/AudioPlayer';
import SectionsList from '../../components/player/SectionsList';
import type { Summary } from '../../types';

export default function SummaryDetailPage() {
  const { slug } = useParams();
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentSection, setCurrentSection] = useState(0);
  const autoAdvanceRef = useRef(false);

  const handleSectionEnd = useCallback(() => {
    autoAdvanceRef.current = true;
  }, []);

  const handleError = useCallback(() => {
    // Stop on error
  }, []);

  const { isPlaying, rate, setRate, speak, stop, togglePlayPause } = useSpeechSynthesis({
    onEnd: handleSectionEnd,
    onError: handleError,
  });

  useEffect(() => {
    if (slug) {
      publicApi.getSummary(slug)
        .then(res => setSummary(res.data))
        .finally(() => setLoading(false));
    }
  }, [slug]);

  // Auto-advance to next section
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
  }, [isPlaying, currentSection, summary, speak]);

  const handlePlayPause = () => {
    if (!summary) return;
    if (isPlaying) {
      togglePlayPause();
    } else if (window.speechSynthesis.paused) {
      togglePlayPause();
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

  const handleRateChange = (newRate: number) => {
    setRate(newRate);
    if (isPlaying && summary) {
      stop();
      // Small delay to restart with new rate
      setTimeout(() => speak(summary.sections[currentSection].text), 50);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: 64 }}><Spin size="large" /></div>;
  if (!summary) return <p>Summary not found.</p>;

  return (
    <div style={{ maxWidth: 720, margin: '0 auto', paddingTop: 40, paddingBottom: 64 }}>
      {/* Back link */}
      <Link to="/playlists" style={{
        fontSize: 11,
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        fontWeight: 600,
        color: 'var(--muted)',
      }}>
        ← All summaries
      </Link>

      {/* Kicker */}
      {(summary.venue || summary.year) && (
        <div style={{
          marginTop: 20,
          fontSize: 11,
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: 700,
          color: 'var(--accent)',
        }}>
          {[summary.venue, summary.year].filter(Boolean).join(' ')}
        </div>
      )}

      {/* Title */}
      <h1 style={{
        fontFamily: "'Lora', serif",
        fontSize: 32,
        fontWeight: 700,
        color: 'var(--ink)',
        marginTop: 8,
        marginBottom: 8,
        lineHeight: 1.2,
      }}>
        {summary.title}
      </h1>

      {/* Authors */}
      <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>
        {summary.authors}
      </p>

      {/* Tags */}
      {summary.tags?.length > 0 && (
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
          {summary.tags.map(tag => (
            <Tag key={tag} style={{
              background: 'var(--surface-alt)',
              border: '1px solid var(--border)',
              borderRadius: 2,
              fontSize: 11,
            }}>
              {tag}
            </Tag>
          ))}
        </div>
      )}

      {/* TL;DR */}
      {summary.tldr && (
        <div style={{
          borderLeft: '3px solid var(--ink)',
          paddingLeft: 20,
          marginBottom: 24,
        }}>
          <p style={{
            fontFamily: "'Lora', serif",
            fontStyle: 'italic',
            fontSize: 15,
            color: 'var(--ink-secondary)',
            lineHeight: 1.7,
          }}>
            {summary.tldr}
          </p>
        </div>
      )}

      {/* Divider */}
      <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '24px 0' }} />

      {/* Audio Player */}
      <AudioPlayer
        sections={summary.sections}
        currentIndex={currentSection}
        isPlaying={isPlaying}
        rate={rate}
        onPlayPause={handlePlayPause}
        onPrev={handlePrev}
        onNext={handleNext}
        onRateChange={handleRateChange}
      />

      {/* Sections List */}
      <div style={{ marginTop: 24 }}>
        <SectionsList
          sections={summary.sections}
          currentIndex={currentSection}
          isPlaying={isPlaying}
          onSelect={handleSelectSection}
        />
      </div>
    </div>
  );
}
