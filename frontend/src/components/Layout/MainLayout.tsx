/** 主布局 - 侧栏 + 内容区 */
import { Layout } from 'antd';
import Sidebar from '../Sidebar/ConversationList';
import UserPanel from '../Sidebar/UserPanel';

const { Sider, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <Layout style={{ height: '100vh' }}>
      <Sider
        width={300}
        style={{
          background: '#fff',
          borderRight: '1px solid #f0f0f0',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <UserPanel />
        <Sidebar />
      </Sider>
      <Content style={{ display: 'flex', flexDirection: 'column', background: '#fff' }}>
        {children}
      </Content>
    </Layout>
  );
}
