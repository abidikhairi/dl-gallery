import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Form, Input, Button, message } from 'antd';
import { useAuthStore } from '../../store/useAuthStore';

export default function AdminLoginPage() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    navigate('/admin', { replace: true });
    return null;
  }

  const onFinish = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      await login(values.username, values.password);
      navigate('/admin');
    } catch {
      message.error('Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
      background: 'var(--bg)',
    }}>
      <div style={{
        width: 380,
        background: '#fff',
        border: '1px solid var(--border)',
        borderRadius: 2,
        padding: '40px 36px',
      }}>
        <h1 style={{
          fontFamily: "'Lora', serif",
          fontSize: 24,
          fontWeight: 700,
          color: 'var(--ink)',
          marginBottom: 4,
          textAlign: 'center',
        }}>
          The DL Gallery
        </h1>
        <p style={{
          fontSize: 13,
          color: 'var(--muted)',
          textAlign: 'center',
          marginBottom: 32,
        }}>
          Admin sign in
        </p>

        <Form onFinish={onFinish} layout="vertical" requiredMark={false}>
          <Form.Item
            name="username"
            label={<span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, color: 'var(--muted)' }}>Username</span>}
            rules={[{ required: true, message: 'Required' }]}
          >
            <Input size="large" autoFocus />
          </Form.Item>

          <Form.Item
            name="password"
            label={<span style={{ fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 600, color: 'var(--muted)' }}>Password</span>}
            rules={[{ required: true, message: 'Required' }]}
          >
            <Input.Password size="large" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            block
            size="large"
            style={{
              marginTop: 8,
              background: 'var(--ink)',
              borderColor: 'var(--ink)',
              height: 44,
              fontWeight: 600,
            }}
          >
            Sign in
          </Button>
        </Form>
      </div>
    </div>
  );
}
