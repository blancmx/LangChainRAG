/** 用户面板 - 头像 + 操作菜单 */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar, Dropdown, Modal, Form, Input, message, Typography, Space, Button } from 'antd';
import {
  UserOutlined, LogoutOutlined, KeyOutlined, SettingOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';
import * as authApi from '../../api/auth';

const { Text } = Typography;

export default function UserPanel() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [pwdOpen, setPwdOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleChangePassword = async (values: { old_password: string; new_password: string }) => {
    setLoading(true);
    try {
      await authApi.changePassword(values.old_password, values.new_password);
      message.success('密码修改成功，请重新登录');
      setPwdOpen(false);
      logout();
      navigate('/login');
    } catch (err: any) {
      message.error(err.response?.data?.detail || '修改失败');
    } finally {
      setLoading(false);
    }
  };

  const items = [
    {
      key: 'password',
      icon: <KeyOutlined />,
      label: '修改密码',
      onClick: () => setPwdOpen(true),
    },
    ...(user?.role === 'admin' ? [{
      key: 'admin',
      icon: <SettingOutlined />,
      label: '知识库管理',
      onClick: () => navigate('/admin/kb'),
    }] : []),
    { type: 'divider' as const },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: '退出登录',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <>
      <div style={{ padding: '16px 12px', borderBottom: '1px solid #f0f0f0' }}>
        <Dropdown menu={{ items }} trigger={['click']} placement="bottomLeft">
          <Space style={{ cursor: 'pointer', width: '100%', justifyContent: 'space-between' }}>
            <Space>
              <Avatar icon={<UserOutlined />} style={{ background: '#1677ff' }} />
              <Text strong>{user?.username}</Text>
            </Space>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {user?.role === 'admin' ? '管理员' : '用户'}
            </Text>
          </Space>
        </Dropdown>
      </div>

      <Modal
        title="修改密码"
        open={pwdOpen}
        onCancel={() => setPwdOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleChangePassword}>
          <Form.Item
            name="old_password"
            label="原密码"
            rules={[{ required: true, message: '请输入原密码' }]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="new_password"
            label="新密码"
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '至少 6 个字符' },
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item
            name="confirm"
            label="确认新密码"
            dependencies={['new_password']}
            rules={[
              { required: true, message: '请确认新密码' },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue('new_password') === value) return Promise.resolve();
                  return Promise.reject(new Error('两次密码不一致'));
                },
              }),
            ]}
          >
            <Input.Password />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block>
              确认修改
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
