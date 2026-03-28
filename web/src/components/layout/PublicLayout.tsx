import { Outlet, Link } from 'react-router-dom';
import { Layout } from 'antd';

const { Header, Content, Footer } = Layout;

export default function PublicLayout() {
  return (
    <Layout style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Header style={{
        background: 'var(--bg)',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 32px',
        height: 56,
      }}>
        <Link to="/" style={{ textDecoration: 'none' }}>
          <span style={{
            fontFamily: "'Lora', serif",
            fontSize: 20,
            fontWeight: 700,
            color: 'var(--ink)',
            letterSpacing: '-0.02em',
          }}>
            The DL Gallery
          </span>
        </Link>
        <nav style={{ marginLeft: 'auto', display: 'flex', gap: 24 }}>
          <Link to="/playlists" style={{
            fontSize: 13,
            color: 'var(--ink-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            fontWeight: 600,
          }}>
            Playlists
          </Link>
        </nav>
      </Header>
      <Content style={{ padding: '0 32px', maxWidth: 1080, margin: '0 auto', width: '100%' }}>
        <Outlet />
      </Content>
      <Footer style={{
        textAlign: 'center',
        background: 'var(--bg)',
        color: 'var(--muted)',
        fontSize: 12,
        borderTop: '1px solid var(--border)',
      }}>
        The DL Gallery
      </Footer>
    </Layout>
  );
}
