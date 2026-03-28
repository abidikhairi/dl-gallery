import type { Section } from '../../types';

interface Props {
  sections: Section[];
  currentIndex: number;
  isPlaying: boolean;
  onSelect: (index: number) => void;
}

export default function SectionsList({ sections, currentIndex, isPlaying, onSelect }: Props) {
  return (
    <div>
      {sections.map((section, index) => {
        const isActive = index === currentIndex;
        return (
          <div
            key={index}
            onClick={() => onSelect(index)}
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 16,
              padding: '14px 16px',
              cursor: 'pointer',
              borderLeft: isActive ? '3px solid var(--ink)' : '3px solid transparent',
              background: isActive ? 'var(--surface)' : 'transparent',
              borderBottom: '1px solid var(--border)',
              transition: 'all 0.15s',
            }}
          >
            <span style={{
              fontSize: 13,
              fontWeight: 600,
              color: 'var(--muted)',
              minWidth: 28,
              fontFamily: "'JetBrains Mono', monospace",
            }}>
              {String(index + 1).padStart(2, '0')}
            </span>
            <div>
              <div style={{
                fontSize: 14,
                fontWeight: isActive ? 700 : 500,
                color: 'var(--ink)',
              }}>
                {section.title}
                {isActive && isPlaying && (
                  <span style={{ fontSize: 10, marginLeft: 8, color: 'var(--accent)' }}>● Playing</span>
                )}
              </div>
              {section.description && (
                <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
                  {section.description}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
