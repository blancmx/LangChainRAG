/** 登录/注册 模态弹窗 — 蓝白主题 */
import { useState } from 'react';
import { Modal, Form, Input, Button, Typography, message } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import * as authApi from '../../api/auth';
import { useAuthStore } from '../../store/authStore';

const { Text } = Typography;

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const BLUE = '#3050FF';

const inputStyle: React.CSSProperties = {
  background: '#F8FAFC',
  border: '1px solid #E2E8F0',
  borderRadius: 12,
  height: 48,
  color: '#0F172A',
};

const labelStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: 14,
  marginBottom: 6,
};

export default function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);

  const handleLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const tokenRes = await authApi.login(values.username, values.password);
      const user = await authApi.getMe();
      setAuth(tokenRes.access_token, user);
      message.success('登录成功');
      onClose();
      onSuccess();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const tokenRes = await authApi.register(values.username, values.password);
      const user = await authApi.getMe();
      setAuth(tokenRes.access_token, user);
      message.success('注册成功');
      onClose();
      onSuccess();
    } catch (err: any) {
      message.error(err.response?.data?.detail || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={420}
      centered
      destroyOnClose
      styles={{
        content: {
          background: '#FFFFFF',
          borderRadius: 20,
          border: '1px solid #E2E8F0',
          boxShadow: '0 32px 80px rgba(0,0,0,0.12)',
          padding: 0,
          overflow: 'hidden',
        },
        mask: {
          background: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(8px)',
        },
      }}
    >
      {/* 顶部蓝色装饰条 */}
      <div style={{
        height: 4,
        background: 'linear-gradient(90deg, #3050FF, #4B6BFF, #6366F1)',
      }} />

      <div style={{ padding: '32px 32px 28px' }}>
        {/* 图标 + 标题 */}
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 52,
            height: 52,
            borderRadius: 16,
            background: 'linear-gradient(135deg, #3050FF, #4B6BFF)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 24,
            margin: '0 auto 16px',
            boxShadow: '0 4px 16px rgba(48, 80, 255, 0.3)',
          }}>
            💡
          </div>
          <Text style={{ color: '#64748B', fontSize: 13, letterSpacing: '2px', textTransform: 'uppercase' as const }}>
            {tab === 'login' ? '欢迎回来' : '加入我们'}
          </Text>
        </div>

        {/* Tab 切换 */}
        <div style={{
          display: 'flex',
          gap: 4,
          background: '#F1F5F9',
          borderRadius: 12,
          padding: 4,
          marginBottom: 28,
        }}>
          <button
            onClick={() => setTab('login')}
            style={{
              flex: 1,
              padding: '10px 0',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              fontSize: 15,
              fontWeight: 600,
              background: tab === 'login' ? BLUE : 'transparent',
              color: tab === 'login' ? '#fff' : '#64748B',
              transition: 'all 0.2s',
            }}
          >
            登录
          </button>
          <button
            onClick={() => setTab('register')}
            style={{
              flex: 1,
              padding: '10px 0',
              borderRadius: 10,
              border: 'none',
              cursor: 'pointer',
              fontSize: 15,
              fontWeight: 600,
              background: tab === 'register' ? BLUE : 'transparent',
              color: tab === 'register' ? '#fff' : '#64748B',
              transition: 'all 0.2s',
            }}
          >
            注册
          </button>
        </div>

        {/* 登录表单 */}
        {tab === 'login' && (
          <Form onFinish={handleLogin} layout="vertical" size="large">
            <Form.Item
              name="username"
              rules={[{ required: true, message: '请输入用户名' }]}
              label={<span style={labelStyle}>用户名</span>}
              style={{ marginBottom: 20 }}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#94A3B8' }} />}
                placeholder="输入用户名"
                style={inputStyle}
              />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
              label={<span style={labelStyle}>密码</span>}
              style={{ marginBottom: 28 }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#94A3B8' }} />}
                placeholder="输入密码"
                style={inputStyle}
              />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                style={{
                  height: 48,
                  borderRadius: 12,
                  fontSize: 16,
                  fontWeight: 600,
                  background: BLUE,
                  border: 'none',
                  boxShadow: '0 4px 20px rgba(48, 80, 255, 0.35)',
                }}
              >
                登录
              </Button>
            </Form.Item>
          </Form>
        )}

        {/* 注册表单 */}
        {tab === 'register' && (
          <Form onFinish={handleRegister} layout="vertical" size="large">
            <Form.Item
              name="username"
              rules={[
                { required: true, message: '请输入用户名' },
                { min: 2, message: '用户名至少 2 个字符' },
              ]}
              label={<span style={labelStyle}>用户名</span>}
              style={{ marginBottom: 20 }}
            >
              <Input
                prefix={<UserOutlined style={{ color: '#94A3B8' }} />}
                placeholder="设置用户名"
                style={inputStyle}
              />
            </Form.Item>
            <Form.Item
              name="password"
              rules={[
                { required: true, message: '请输入密码' },
                { min: 6, message: '密码至少 6 个字符' },
              ]}
              label={<span style={labelStyle}>密码</span>}
              style={{ marginBottom: 20 }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#94A3B8' }} />}
                placeholder="设置密码"
                style={inputStyle}
              />
            </Form.Item>
            <Form.Item
              name="confirm"
              dependencies={['password']}
              rules={[
                { required: true, message: '请确认密码' },
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!value || getFieldValue('password') === value) return Promise.resolve();
                    return Promise.reject(new Error('两次密码不一致'));
                  },
                }),
              ]}
              label={<span style={labelStyle}>确认密码</span>}
              style={{ marginBottom: 28 }}
            >
              <Input.Password
                prefix={<LockOutlined style={{ color: '#94A3B8' }} />}
                placeholder="再次输入密码"
                style={inputStyle}
              />
            </Form.Item>
            <Form.Item style={{ marginBottom: 0 }}>
              <Button
                type="primary"
                htmlType="submit"
                loading={loading}
                block
                style={{
                  height: 48,
                  borderRadius: 12,
                  fontSize: 16,
                  fontWeight: 600,
                  background: BLUE,
                  border: 'none',
                  boxShadow: '0 4px 20px rgba(48, 80, 255, 0.35)',
                }}
              >
                注册
              </Button>
            </Form.Item>
          </Form>
        )}

        {/* 底部提示 */}
        <div style={{ textAlign: 'center', marginTop: 20 }}>
          <Text style={{ color: '#94A3B8', fontSize: 12 }}>
            管理员: admin / 123456
          </Text>
        </div>
      </div>
    </Modal>
  );
}
