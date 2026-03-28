import {
  StepBackwardOutlined,
  StepForwardOutlined,
  CaretRightOutlined,
  PauseOutlined,
} from '@ant-design/icons';
import Waveform from './Waveform';
import SpeedToggle from './SpeedToggle';
import type { Section } from '../../types';

interface Props {
  sections: Section[];
  currentIndex: number;
  isPlaying: boolean;
  rate: number;
  onPlayPause: () => void;
  onPrev: () => void;
  onNext: () => void;
  onRateChange: (rate: number) => void;
}

export default function AudioPlayer({
  sections, currentIndex, isPlaying, rate,
  onPlayPause, onPrev, onNext, onRateChange,
}: Props) {
  const section = sections[currentIndex];
  const progress = sections.length > 0 ? ((currentIndex + 1) / sections.length) * 100 : 0;

  return (
    <div style={{
      background: 'var(--surface)',
      border: '1px solid var(--border)',
      borderRadius: 2,
      padding: '28px 32px',
    }}>
      {/* Now Playing Label */}
      <div style={{
        fontSize: 10,
        textTransform: 'uppercase',
        letterSpacing: '0.12em',
        fontWeight: 700,
        color: 'var(--muted)',
        marginBottom: 12,
      }}>
        Now Playing
      </div>

      {/* Section Info */}
      <h3 style={{
        fontFamily: "'Lora', serif",
        fontSize: 18,
        fontWeight: 600,
        color: 'var(--ink)',
        marginBottom: 4,
      }}>
        {section?.title}
      </h3>
      {section?.description && (
        <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 16 }}>
          {section.description}
        </p>
      )}

      {/* Waveform */}
      <Waveform isPlaying={isPlaying} />

      {/* Progress Bar */}
      <div style={{ margin: '16px 0', position: 'relative' }}>
        <div style={{
          height: 2,
          background: 'var(--border)',
          borderRadius: 1,
          width: '100%',
        }}>
          <div style={{
            height: '100%',
            background: 'var(--ink)',
            borderRadius: 1,
            width: `${progress}%`,
            transition: 'width 0.3s',
          }} />
        </div>
        <div style={{
          position: 'absolute',
          top: -3,
          left: `${progress}%`,
          transform: 'translateX(-50%)',
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'var(--ink)',
          transition: 'left 0.3s',
        }} />
      </div>

      {/* Section Counter */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 12,
        color: 'var(--muted)',
        marginBottom: 16,
      }}>
        <span>Section {currentIndex + 1} of {sections.length}</span>
        <span>{Math.round(progress)}% complete</span>
      </div>

      {/* Controls */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
      }}>
        <button
          onClick={onPrev}
          disabled={currentIndex === 0}
          style={{
            background: 'none',
            border: 'none',
            cursor: currentIndex === 0 ? 'default' : 'pointer',
            color: currentIndex === 0 ? 'var(--border)' : 'var(--ink)',
            fontSize: 18,
            padding: 8,
          }}
        >
          <StepBackwardOutlined />
        </button>

        <button
          onClick={onPlayPause}
          style={{
            width: 44,
            height: 44,
            borderRadius: '50%',
            background: 'var(--ink)',
            color: '#fff',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
          }}
        >
          {isPlaying ? <PauseOutlined /> : <CaretRightOutlined />}
        </button>

        <button
          onClick={onNext}
          disabled={currentIndex >= sections.length - 1}
          style={{
            background: 'none',
            border: 'none',
            cursor: currentIndex >= sections.length - 1 ? 'default' : 'pointer',
            color: currentIndex >= sections.length - 1 ? 'var(--border)' : 'var(--ink)',
            fontSize: 18,
            padding: 8,
          }}
        >
          <StepForwardOutlined />
        </button>

        <SpeedToggle rate={rate} onRateChange={onRateChange} />
      </div>
    </div>
  );
}
