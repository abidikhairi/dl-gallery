import { useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { theme } from './styles/theme';
import { useAuthStore } from './store/useAuthStore';
import PublicLayout from './components/layout/PublicLayout';
import AdminLayout from './components/layout/AdminLayout';
import AdminRoute from './components/auth/AdminRoute';
import HomePage from './pages/public/HomePage';
import PlaylistsPage from './pages/public/PlaylistsPage';
import PlaylistDetailPage from './pages/public/PlaylistDetailPage';
import SummaryDetailPage from './pages/public/SummaryDetailPage';
import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminSummariesPage from './pages/admin/AdminSummariesPage';
import AdminSummaryEditor from './pages/admin/AdminSummaryEditor';
import AdminPlaylistsPage from './pages/admin/AdminPlaylistsPage';
import AdminPlaylistEditor from './pages/admin/AdminPlaylistEditor';
import AdminTagsPage from './pages/admin/AdminTagsPage';

export default function App() {
  const loadUser = useAuthStore(s => s.loadUser);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  return (
    <ConfigProvider theme={theme}>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/playlists" element={<PlaylistsPage />} />
            <Route path="/playlists/:slug" element={<PlaylistDetailPage />} />
            <Route path="/summaries/:slug" element={<SummaryDetailPage />} />
          </Route>

          {/* Admin auth */}
          <Route path="/admin/login" element={<AdminLoginPage />} />

          {/* Admin protected */}
          <Route element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/summaries" element={<AdminSummariesPage />} />
              <Route path="/admin/summaries/new" element={<AdminSummaryEditor />} />
              <Route path="/admin/summaries/:id/edit" element={<AdminSummaryEditor />} />
              <Route path="/admin/playlists" element={<AdminPlaylistsPage />} />
              <Route path="/admin/playlists/new" element={<AdminPlaylistEditor />} />
              <Route path="/admin/playlists/:id/edit" element={<AdminPlaylistEditor />} />
              <Route path="/admin/tags" element={<AdminTagsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </ConfigProvider>
  );
}
