import { useAuthStore } from '../../store/useAuthStore';

export default function AdminDashboard() {
  const { user } = useAuthStore();

  return (
    <div>
      <h1 style={{ fontFamily: "'Lora', serif", fontSize: 28, marginBottom: 8 }}>
        Dashboard
      </h1>
      <p style={{ color: 'var(--ink-secondary)', marginBottom: 32 }}>
        Welcome back, {user?.username}.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { label: 'Summaries', href: '/admin/summaries' },
          { label: 'Playlists', href: '/admin/playlists' },
          { label: 'Tags', href: '/admin/tags' },
        ].map(item => (
          <a key={item.href} href={item.href} style={{
            display: 'block',
            background: '#fff',
            border: '1px solid var(--border)',
            borderRadius: 2,
            padding: '24px',
            textDecoration: 'none',
            color: 'var(--ink)',
          }}>
            <span style={{
              fontSize: 11,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              fontWeight: 700,
              color: 'var(--muted)',
            }}>
              Manage
            </span>
            <h3 style={{ fontFamily: "'Lora', serif", fontSize: 18, marginTop: 4 }}>
              {item.label}
            </h3>
          </a>
        ))}
      </div>
    </div>
  );
}
