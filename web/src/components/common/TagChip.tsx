interface Props {
  name: string;
  active?: boolean;
  onClick?: () => void;
}

export default function TagChip({ name, active, onClick }: Props) {
  return (
    <span
      onClick={onClick}
      style={{
        display: 'inline-block',
        padding: '4px 12px',
        fontSize: 11,
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        background: active ? 'var(--ink)' : 'var(--surface-alt)',
        color: active ? '#fff' : 'var(--ink-secondary)',
        border: `1px solid ${active ? 'var(--ink)' : 'var(--border)'}`,
        borderRadius: 2,
        cursor: onClick ? 'pointer' : 'default',
        transition: 'all 0.15s',
      }}
    >
      {name}
    </span>
  );
}
