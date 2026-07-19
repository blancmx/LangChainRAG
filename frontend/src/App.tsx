/** 主应用 - 路由配置 + 代码分割 + 主题切换 */
import { useEffect, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, theme, App as AntApp, Spin } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import { useAuthStore } from './store/authStore';
import { useThemeStore } from './store/themeStore';

// 按路由代码分割
const Landing = lazy(() => import('./pages/Landing'));
const Chat = lazy(() => import('./pages/Chat'));
const Profile = lazy(() => import('./pages/Profile'));
const KnowledgeBase = lazy(() => import('./pages/admin/KnowledgeBase'));
const ProtectedRoute = lazy(() => import('./components/Common/ProtectedRoute'));
const AdminRoute = lazy(() => import('./components/Common/AdminRoute'));

/** 加载中占位 */
function PageLoading() {
  return (
    <div style={{
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: '#0A0E1A',
    }}>
      <Spin size="large" />
    </div>
  );
}

function AppContent() {
  const { initFromStorage } = useAuthStore();

  useEffect(() => {
    initFromStorage();
  }, [initFromStorage]);

  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/chat" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/chat/:id" element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin/kb" element={<AdminRoute><KnowledgeBase /></AdminRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  const { isDark } = useThemeStore();

  // 初始化 theme CSS 变量
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: '#3050FF',
          colorPrimaryHover: '#4B6BFF',
          borderRadius: 8,
          colorBgContainer: isDark ? '#1E293B' : '#FFFFFF',
          colorBgElevated: isDark ? '#1E293B' : '#FFFFFF',
          colorBorder: isDark ? '#334155' : '#E2E8F0',
          colorText: isDark ? '#F1F5F9' : '#0F172A',
          colorTextSecondary: isDark ? '#94A3B8' : '#64748B',
          colorBgTextHover: isDark ? '#334155' : '#F8FAFC',
          colorSplit: isDark ? '#334155' : '#F1F5F9',
          colorBgLayout: isDark ? '#0F172A' : '#F8FAFC',
        },
        components: {
          Button: {
            primaryShadow: '0 2px 8px rgba(48, 80, 255, 0.25)',
          },
          Card: {
            boxShadow: isDark ? '0 1px 3px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.04)',
          },
          Input: {
            activeShadow: '0 0 0 4px rgba(48, 80, 255, 0.08)',
            colorBgContainer: isDark ? '#1E293B' : '#FFFFFF',
          },
          Modal: {
            boxShadow: '0 32px 80px rgba(0,0,0,0.3)',
          },
          Dropdown: {
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          },
        },
      }}
    >
      <AntApp>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
}
