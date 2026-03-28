import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { Layout, Menu } from 'antd';
import {
  FileTextOutlined,
  PlaySquareOutlined,
  TagsOutlined,
  LogoutOutlined,
  DashboardOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/useAuthStore';

const { Sider, Content } = Layout;

export default function AdminLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login');
  };

  const menuItems = [
    { key: '/admin', icon: <DashboardOutlined />, label: <Link to="/admin">Dashboard</Link> },
    { key: '/admin/summaries', icon: <FileTextOutlined />, label: <Link to="/admin/summaries">Summaries</Link> },
    { key: '/admin/playlists', icon: <PlaySquareOutlined />, label: <Link to="/admin/playlists">Playlists</Link> },
    { key: '/admin/tags', icon: <TagsOutlined />, label: <Link to="/admin/tags">Tags</Link> },
    { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', onClick: handleLogout, danger: true },
  ];

  const selectedKey = menuItems
    .filter(item => item.key !== 'logout')
    .reverse()
    .find(item => location.pathname.startsWith(item.key))?.key || '/admin';

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider
        width={220}
        style={{
          background: 'var(--admin-primary)',
          borderRight: 'none',
        }}
      >
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
        }}>
          <Link to="/admin" style={{ textDecoration: 'none' }}>
            <span style={{
              fontFamily: "'Lora', serif",
              fontSize: 16,
              fontWeight: 700,
              color: '#ffffff',
            }}>
              DL Gallery Admin
            </span>
          </Link>
        </div>
        <Menu
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          style={{
            background: 'transparent',
            borderRight: 'none',
            color: 'rgba(255,255,255,0.85)',
            marginTop: 8,
          }}
          theme="dark"
        />
      </Sider>
      <Content style={{
        padding: 32,
        background: 'var(--bg)',
        overflow: 'auto',
      }}>
        <Outlet />
      </Content>
    </Layout>
  );
}
