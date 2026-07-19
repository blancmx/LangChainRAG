/** 登录/注册 模态弹窗 — 优化版：品牌图标 + 动效 + 视觉增强 */
import { useState } from 'react';
import { Modal, Form, Input, Button, Typography, App } from 'antd';
import { UserOutlined, LockOutlined } from '@ant-design/icons';
import { motion, AnimatePresence } from 'motion/react';
import * as authApi from '../../api/auth';
import { useAuthStore } from '../../store/authStore';
import BrandIcon from '../Common/BrandIcon';
import './AuthModal.css';

const { Text } = Typography;

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [loading, setLoading] = useState(false);
  const setAuth = useAuthStore((s) => s.setAuth);
  const { message } = App.useApp();

  /** 先存 token → 再 getMe（否则 getMe 不带 Authorization header 会 401） */
  const handleLogin = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const tokenRes = await authApi.login(values.username, values.password);
      localStorage.setItem('token', tokenRes.access_token);
      const user = await authApi.getMe();
      setAuth(tokenRes.access_token, user);
      message.success('登录成功');
      onClose();
      onSuccess();
    } catch (err: any) {
      localStorage.removeItem('token');
      message.error(err.response?.data?.detail || '登录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (values: { username: string; password: string }) => {
    setLoading(true);
    try {
      const tokenRes = await authApi.register(values.username, values.password);
      localStorage.setItem('token', tokenRes.access_token);
      const user = await authApi.getMe();
      setAuth(tokenRes.access_token, user);
      message.success('注册成功');
      onClose();
      onSuccess();
    } catch (err: any) {
      localStorage.removeItem('token');
      message.error(err.response?.data?.detail || '注册失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSwitchTab = (newTab: 'login' | 'register') => {
    if (newTab !== tab) setTab(newTab);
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
          position: 'relative',
        },
        mask: {
          background: 'rgba(15, 23, 42, 0.5)',
          backdropFilter: 'blur(8px)',
        },
      }}
    >
      {/* 装饰光球 */}
      <div className="auth-modal-orb auth-modal-orb--1" />
      <div className="auth-modal-orb auth-modal-orb--2" />

      {/* 顶部渐变装饰条 */}
      <div className="auth-top-bar" />

      <div style={{ padding: '32px 32px 28px', position: 'relative', zIndex: 1 }}>
        {/* 品牌图标 + 标题 */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: 'center', marginBottom: 24 }}
        >
          <div className="auth-modal-brand">
            <div className="auth-modal-brand-glow" />
            <div className="auth-modal-brand-icon">
              <BrandIcon size={24} dark />
            </div>
          </div>
          <Text style={{ color: '#64748B', fontSize: 12, letterSpacing: '2px', textTransform: 'uppercase' }}>
            {tab === 'login' ? '欢迎回来' : '加入我们'}
          </Text>
        </motion.div>

        {/* 表单标题 */}
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          style={{ textAlign: 'center', marginBottom: 28 }}
        >
          <Text style={{ color: '#0F172A', fontSize: 22, fontWeight: 700 }}>
            {tab === 'login' ? '登录' : '注册'}
          </Text>
        </motion.div>

        {/* 表单容器 — AnimatePresence 实现切换动效 */}
        <div style={{ position: 'relative' }}>
          <AnimatePresence mode="wait">
            {tab === 'login' ? (
              <motion.div
                key="login-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <Form onFinish={handleLogin} layout="vertical" size="large">
                  <Form.Item
                    name="username"
                    rules={[{ required: true, message: '请输入用户名' }]}
                    label={<span className="auth-label">用户名</span>}
                    style={{ marginBottom: 20 }}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="输入用户名"
                      className="auth-input"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[{ required: true, message: '请输入密码' }]}
                    label={<span className="auth-label">密码</span>}
                    style={{ marginBottom: 28 }}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="输入密码"
                      className="auth-input"
                    />
                  </Form.Item>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      block
                      className="auth-submit-btn"
                    >
                      登录
                    </Button>
                  </Form.Item>
                  <div style={{ textAlign: 'center', marginTop: 20 }}>
                    <span className="auth-switch-text">
                      还没有账号？{' '}
                      <Button
                        type="link"
                        onClick={() => handleSwitchTab('register')}
                        className="auth-switch-link"
                      >
                        立即注册
                      </Button>
                    </span>
                  </div>
                </Form>
              </motion.div>
            ) : (
              <motion.div
                key="register-form"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              >
                <Form onFinish={handleRegister} layout="vertical" size="large">
                  <Form.Item
                    name="username"
                    rules={[
                      { required: true, message: '请输入用户名' },
                      { min: 2, message: '用户名至少 2 个字符' },
                    ]}
                    label={<span className="auth-label">用户名</span>}
                    style={{ marginBottom: 20 }}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="设置用户名"
                      className="auth-input"
                    />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    rules={[
                      { required: true, message: '请输入密码' },
                      { min: 6, message: '密码至少 6 个字符' },
                    ]}
                    label={<span className="auth-label">密码</span>}
                    style={{ marginBottom: 20 }}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="设置密码"
                      className="auth-input"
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
                    label={<span className="auth-label">确认密码</span>}
                    style={{ marginBottom: 28 }}
                  >
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="再次输入密码"
                      className="auth-input"
                    />
                  </Form.Item>
                  <Form.Item style={{ marginBottom: 0 }}>
                    <Button
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                      block
                      className="auth-submit-btn"
                    >
                      注册
                    </Button>
                  </Form.Item>
                  <div style={{ textAlign: 'center', marginTop: 20 }}>
                    <span className="auth-switch-text">
                      已有账号？{' '}
                      <Button
                        type="link"
                        onClick={() => handleSwitchTab('login')}
                        className="auth-switch-link"
                      >
                        返回登录
                      </Button>
                    </span>
                  </div>
                </Form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </Modal>
  );
}
