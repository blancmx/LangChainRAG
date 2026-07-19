/** 侧边栏用户面板 — 头像可点击退出登录 */
import { useNavigate, useLocation } from 'react-router-dom';
import { Typography, Space, Dropdown, Modal } from 'antd';
import {
  RightOutlined,
  IdcardOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../../store/authStore';

const { Text } = Typography;

/** 从 avatar_url JSON 解析头像配置 */
function parseAvatar(avatarUrl?: string): { color: string; icon: string } {
  if (!avatarUrl) return { color: '#3050FF', icon: '💡' };
  try {
    return JSON.parse(avatarUrl);
  } catch {
    return { color: '#3050FF', icon: '💡' };
  }
}

export default function UserPanel() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const avatar = parseAvatar(user?.avatar_url);
  const displayName = user?.nickname || user?.username || '用户';
  const isProfilePage = location.pathname === '/profile';

  const handleLogout = () => {
    Modal.confirm({
      title: '确认退出登录？',
      content: '退出后需要重新登录',
      okText: '退出',
      cancelText: '取消',
      okButtonProps: { danger: true },
      onOk: () => {
        logout();
        navigate('/');
      },
    });
  };

  const avatarMenuItems = [
    {
      key: 'profile',
      icon: <IdcardOutlined />,
      label: '个人中心',
      onClick: () => navigate('/profile'),
    },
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
      {/* ─── 用户信息头 ─── */}
      <div style={{
        padding: '14px 14px 8px',
        borderBottom: '1px solid var(--sidebar-border)',
        background: 'var(--sidebar-header-bg)',
      }}>
        <Space style={{ width: '100%', justifyContent: 'space-between' }}>
          <Dropdown menu={{ items: avatarMenuItems }} placement="bottomLeft" trigger={['click']}>
            <Space style={{ cursor: 'pointer' }}>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: `linear-gradient(135deg, ${avatar.color}, ${avatar.color}dd)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
                boxShadow: `0 2px 8px ${avatar.color}44`,
                flexShrink: 0,
                transition: 'transform 0.2s',
              }}
                onMouseEnter={(e) => { e.currentTarget.style.transform = 'scale(1.08)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.transform = 'scale(1)'; }}
              >
                {avatar.icon}
              </div>
              <div style={{ lineHeight: 1.3 }}>
                <Text strong style={{ color: 'var(--sidebar-text)', fontSize: 14, display: 'block' }}>
                  {displayName}
                </Text>
                {user?.bio && (
                  <Text style={{ color: 'var(--sidebar-muted)', fontSize: 11, display: 'block', maxWidth: 140 }} ellipsis>
                    {user.bio}
                  </Text>
                )}
              </div>
            </Space>
          </Dropdown>
          <div style={{
            padding: '2px 8px',
            borderRadius: 6,
            background: user?.role === 'admin' ? '#3050FF10' : 'var(--sidebar-icon-bg)',
            fontSize: 11,
            color: user?.role === 'admin' ? '#3050FF' : 'var(--sidebar-muted)',
            fontWeight: 500,
          }}>
            {user?.role === 'admin' ? '管理员' : '用户'}
          </div>
        </Space>
      </div>

      {/* ─── 个人中心入口 ─── */}
      <div style={{ padding: '8px 10px 4px' }}>
        <div
          onClick={() => navigate('/profile')}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '9px 14px',
            borderRadius: 10,
            cursor: 'pointer',
            transition: 'all 0.15s',
            color: 'var(--sidebar-text)',
            background: isProfilePage ? 'var(--sidebar-hover)' : 'transparent',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--sidebar-hover)'; }}
          onMouseLeave={(e) => {
            if (!isProfilePage) e.currentTarget.style.background = 'transparent';
          }}
        >
          <Space size={10}>
            <span style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: isProfilePage
                ? 'linear-gradient(135deg, #3050FF, #4B6BFF)'
                : 'var(--sidebar-icon-bg)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 14,
              color: isProfilePage ? '#fff' : 'var(--sidebar-icon-color)',
              flexShrink: 0,
            }}>
              <IdcardOutlined />
            </span>
            <Text style={{
              fontSize: 13,
              fontWeight: 500,
              color: isProfilePage ? '#3050FF' : 'var(--sidebar-text)',
            }}>
              个人中心
            </Text>
          </Space>
          <RightOutlined style={{ fontSize: 11, color: 'var(--sidebar-muted)' }} />
        </div>
      </div>
    </>
  );
}
