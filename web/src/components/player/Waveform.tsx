import { useMemo } from 'react';

interface Props {
  isPlaying: boolean;
  barCount?: number;
}

export default function Waveform({ isPlaying, barCount = 40 }: Props) {
  const bars = useMemo(
    () => Array.from({ length: barCount }, () => 20 + Math.random() * 80),
    [barCount]
  );

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
      height: 48,
      overflow: 'hidden',
    }}>
      {bars.map((height, i) => (
        <div
          key={i}
          style={{
            width: 3,
            height: `${height}%`,
            background: isPlaying ? 'var(--accent)' : 'var(--border)',
            borderRadius: 1,
            transition: 'background 0.3s',
            animation: isPlaying ? `waveform ${0.4 + Math.random() * 0.6}s ease-in-out infinite alternate` : 'none',
            animationDelay: `${i * 0.02}s`,
          }}
        />
      ))}
      <style>{`
        @keyframes waveform {
          from { transform: scaleY(0.4); }
          to { transform: scaleY(1); }
        }
      `}</style>
    </div>
  );
}
