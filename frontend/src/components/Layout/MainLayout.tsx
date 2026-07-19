/** 主布局 - 支持深色模式 CSS 变量 */
import { Layout, Typography } from 'antd';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MenuFoldOutlined, MenuUnfoldOutlined,
  DatabaseOutlined,
} from '@ant-design/icons';
import Sidebar from '../Sidebar/ConversationList';
import UserPanel from '../Sidebar/UserPanel';
import BrandIcon from '../Common/BrandIcon';
import { useAuthStore } from '../../store/authStore';

const { Sider, Content } = Layout;
const { Text } = Typography;

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);

  return (
    <Layout style={{ height: '100vh', background: 'var(--app-bg)' }}>
      {/* 侧栏 */}
      <Sider
        width={300}
        collapsedWidth={0}
        collapsible
        collapsed={collapsed}
        trigger={null}
        style={{
          background: 'var(--sidebar-bg)',
          borderRight: '1px solid var(--sidebar-border)',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: collapsed ? 'none' : '2px 0 16px rgba(0,0,0,0.04)',
          zIndex: 10,
          transition: 'all 0.3s ease',
          overflow: 'hidden',
        }}
      >
        {/* 侧栏顶部品牌区 — 动态渐变 + 光效 */}
        <div style={{
          flexShrink: 0,
          padding: '16px 14px 12px',
          background: 'linear-gradient(135deg, #3050FF 0%, #4B6BFF 50%, #3050FF 100%)',
          backgroundSize: '200% 200%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'relative',
          overflow: 'hidden',
        }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.backgroundSize = '220% 220%'; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.backgroundSize = '200% 200%'; }}
        >
          {/* 光晕装饰 */}
          <div style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 30% 50%, rgba(255,255,255,0.12) 0%, transparent 60%)',
            pointerEvents: 'none',
          }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, position: 'relative', zIndex: 1 }}>
            <div style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              background: 'rgba(255,255,255,0.2)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backdropFilter: 'blur(4px)',
              border: '1px solid rgba(255,255,255,0.15)',
            }}>
              <BrandIcon size={20} dark />
            </div>
            <div style={{ lineHeight: 1.2 }}>
              <Text style={{ color: '#fff', fontSize: 15, fontWeight: 700, display: 'block' }}>
                知识库问答
              </Text>
              <Text style={{ color: 'rgba(255,255,255,0.65)', fontSize: 10, letterSpacing: '1px' }}>
                RAG SYSTEM
              </Text>
            </div>
          </div>
          {/* 折叠按钮 */}
          <div
            onClick={() => setCollapsed(true)}
            style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: 'rgba(255,255,255,0.15)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.25)')}
            onMouseLeave={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.15)')}
          >
            <MenuFoldOutlined style={{ color: '#fff', fontSize: 12 }} />
          </div>
        </div>

        {/* 用户面板 */}
        <div style={{ flexShrink: 0 }}>
          <UserPanel />
        </div>

        {/* 知识库管理入口（管理员可见） */}
        {user?.role === 'admin' && (
          <div
            onClick={() => navigate('/admin/kb')}
            style={{
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '10px 14px',
              margin: '4px 10px',
              borderRadius: 10,
              cursor: 'pointer',
              background: 'linear-gradient(135deg, #F0F4FF 0%, #EEF2FF 100%)',
              border: '1px solid #E0E7FF',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #E0E7FF 0%, #DDE6FF 100%)';
              e.currentTarget.style.borderColor = '#3050FF';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'linear-gradient(135deg, #F0F4FF 0%, #EEF2FF 100%)';
              e.currentTarget.style.borderColor = '#E0E7FF';
            }}
          >
            <div style={{
              width: 30,
              height: 30,
              borderRadius: 8,
              background: 'linear-gradient(135deg, #3050FF, #4B6BFF)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}>
              <DatabaseOutlined style={{ color: '#fff', fontSize: 14 }} />
            </div>
            <div>
              <Text style={{ color: '#3050FF', fontSize: 13, fontWeight: 600, display: 'block' }}>
                知识库管理
              </Text>
              <Text style={{ color: '#94A3B8', fontSize: 10 }}>
                上传 / 管理文档
              </Text>
            </div>
          </div>
        )}

        {/* 会话列表 — 带滚动条 */}
        <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
          <Sidebar />
        </div>
      </Sider>

      {/* 主内容区 */}
      <Content style={{
        display: 'flex',
        flexDirection: 'column',
        background: 'var(--content-bg)',
        position: 'relative',
      }}>
        {/* 顶部栏（折叠时显示展开按钮） */}
        {collapsed && (
          <div style={{
            padding: '12px 20px',
            borderBottom: '1px solid var(--sidebar-border)',
            background: 'var(--content-bg)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
          }}>
            <div
              onClick={() => setCollapsed(false)}
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                background: 'var(--sidebar-icon-bg)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--sidebar-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--sidebar-icon-bg)')}
            >
              <MenuUnfoldOutlined style={{ color: '#3050FF', fontSize: 14 }} />
            </div>
            <div style={{
              width: 28,
              height: 28,
              borderRadius: 6,
              background: 'linear-gradient(135deg, #3050FF, #4B6BFF)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <BrandIcon size={18} dark />
            </div>
            <Text strong style={{ color: 'var(--sidebar-text)', fontSize: 14 }}>知识库问答系统</Text>
          </div>
        )}

        {/* 子内容 */}
        {children}
      </Content>
    </Layout>
  );
}
