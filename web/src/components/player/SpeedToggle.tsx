const SPEEDS = [1, 1.25, 1.5, 1.75];

interface Props {
  rate: number;
  onRateChange: (rate: number) => void;
}

export default function SpeedToggle({ rate, onRateChange }: Props) {
  const nextSpeed = () => {
    const currentIndex = SPEEDS.indexOf(rate);
    const nextIndex = (currentIndex + 1) % SPEEDS.length;
    onRateChange(SPEEDS[nextIndex]);
  };

  return (
    <button
      onClick={nextSpeed}
      style={{
        background: 'var(--surface-alt)',
        border: '1px solid var(--border)',
        borderRadius: 2,
        padding: '4px 10px',
        fontSize: 12,
        fontWeight: 600,
        color: 'var(--ink-secondary)',
        cursor: 'pointer',
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      {rate}×
    </button>
  );
}
