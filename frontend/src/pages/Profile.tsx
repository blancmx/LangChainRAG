/** 个人中心页面 — 选项卡式集成所有设置功能 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Tabs, Form, Input, Button, Typography, Space, App, Switch,
  Row, Col, Card, Statistic, Tag, Divider, Spin, Descriptions,
  Tooltip, Empty, Popconfirm,
} from 'antd';
import {
  UserOutlined, KeyOutlined, BarChartOutlined, InfoCircleOutlined,
  EditOutlined, CheckOutlined, MessageOutlined, CommentOutlined,
  RobotOutlined, ClockCircleOutlined, CloudServerOutlined, CodeOutlined,
  DatabaseOutlined, RocketOutlined, TeamOutlined,
  MoonOutlined, LogoutOutlined, ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import * as authApi from '../api/auth';
import * as systemApi from '../api/system';
import * as chatApi from '../api/chat';
import AnimatedList from '../components/AnimatedList/AnimatedList';
import MainLayout from '../components/Layout/MainLayout';
import type { ConversationItem } from '../types';

const { Text, Title } = Typography;
const { TextArea } = Input;
const BLUE = '#3050FF';

// ─── 头像配置 ───
const AVATAR_COLORS = [
  '#3050FF', '#10B981', '#F59E0B', '#EF4444',
  '#8B5CF6', '#EC4899', '#06B6D4', '#F97316',
];
const AVATAR_ICONS = ['💡', '🚀', '🤖', '🎯', '💻', '📚', '⚡', '🎨'];

const PROVIDER_LABELS: Record<string, string> = {
  openai: 'OpenAI',
  ollama: 'Ollama (本地)',
};
const PROVIDER_COLORS: Record<string, string> = {
  openai: '#10A37F',
  ollama: '#F5A623',
};

/** 格式化运行时长 */
function fmtUptime(seconds: number) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const parts: string[] = [];
  if (d > 0) parts.push(`${d} 天`);
  if (h > 0) parts.push(`${h} 小时`);
  parts.push(`${m} 分钟`);
  return parts.join(' ');
}

// ════════════════════════════════════════
// Tab 1: 个人资料
// ════════════════════════════════════════
function ProfileTab() {
  const { user, setAuth } = useAuthStore();
  const [nickname, setNickname] = useState('');
  const [bio, setBio] = useState('');
  const [selectedColor, setSelectedColor] = useState(AVATAR_COLORS[0]);
  const [selectedIcon, setSelectedIcon] = useState(AVATAR_ICONS[0]);
  const [loading, setLoading] = useState(false);
  const { message } = App.useApp();

  useEffect(() => {
    if (!user) return;
    setNickname(user.nickname || '');
    setBio(user.bio || '');
    if (user.avatar_url) {
      try {
        const parsed = JSON.parse(user.avatar_url);
        setSelectedColor(parsed.color || AVATAR_COLORS[0]);
        setSelectedIcon(parsed.icon || AVATAR_ICONS[0]);
      } catch { /* keep defaults */ }
    }
  }, [user]);

  const handleSave = async () => {
    setLoading(true);
    try {
      const avatarData = JSON.stringify({ color: selectedColor, icon: selectedIcon });
      const updatedUser = await authApi.updateProfile({
        nickname: nickname.trim() || undefined,
        avatar_url: avatarData,
        bio: bio.trim() || undefined,
      });
      const token = localStorage.getItem('token');
      if (token) setAuth(token, updatedUser);
      message.success('资料更新成功');
    } catch (err: any) {
      message.error(err.response?.data?.detail || '更新失败');
    } finally {
      setLoading(false);
    }
  };

  const name = nickname || user?.username || '用户';

  return (
    <div style={{ maxWidth: 600 }}>
      {/* 头像预览 */}
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ position: 'relative', display: 'inline-block' }}>
          <div style={{
            width: 88,
            height: 88,
            borderRadius: 22,
            background: `linear-gradient(135deg, ${selectedColor}, ${selectedColor}dd)`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 40,
            boxShadow: `0 6px 24px ${selectedColor}44`,
            transition: 'all 0.3s',
          }}>
            {selectedIcon}
          </div>
          <div style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: 30,
            height: 30,
            borderRadius: '50%',
            background: BLUE,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            border: '2px solid #fff',
          }}>
            <EditOutlined style={{ color: '#fff', fontSize: 13 }} />
          </div>
        </div>
        <Title level={4} style={{ marginTop: 12, marginBottom: 2, color: 'var(--sidebar-text)' }}>
          {name}
        </Title>
        <Text style={{ color: 'var(--sidebar-muted)' }}>@{user?.username}</Text>
      </div>

      {/* 头像图标 */}
      <div style={{ marginBottom: 24 }}>
        <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13, marginBottom: 8, display: 'block' }}>
          头像图标
        </Text>
        <Space wrap size={8}>
          {AVATAR_ICONS.map((icon) => (
            <Tooltip key={icon} title={icon}>
              <div
                onClick={() => setSelectedIcon(icon)}
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: 12,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 22,
                  cursor: 'pointer',
                  background: selectedIcon === icon ? `${selectedColor}18` : 'var(--sidebar-hover)',
                  border: selectedIcon === icon ? `2px solid ${selectedColor}` : '1px solid var(--sidebar-border)',
                  transition: 'all 0.2s',
                }}
              >
                {icon}
              </div>
            </Tooltip>
          ))}
        </Space>
      </div>

      {/* 头像颜色 */}
      <div style={{ marginBottom: 24 }}>
        <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13, marginBottom: 8, display: 'block' }}>
          头像颜色
        </Text>
        <Space wrap size={8}>
          {AVATAR_COLORS.map((color) => (
            <div
              key={color}
              onClick={() => setSelectedColor(color)}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: color,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: selectedColor === color ? '3px solid #fff' : 'none',
                boxShadow: selectedColor === color
                  ? `0 0 0 2px ${color}`
                  : '0 1px 4px rgba(0,0,0,0.1)',
                transition: 'all 0.2s',
              }}
            >
              {selectedColor === color && <CheckOutlined style={{ color: '#fff', fontSize: 14 }} />}
            </div>
          ))}
        </Space>
      </div>

      {/* 昵称 */}
      <div style={{ marginBottom: 20 }}>
        <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13, marginBottom: 6, display: 'block' }}>
          昵称
        </Text>
        <Input
          prefix={<UserOutlined style={{ color: 'var(--sidebar-muted)' }} />}
          placeholder="设置昵称（留空使用用户名）"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          style={{
            background: 'var(--sidebar-hover)',
            border: '1px solid var(--sidebar-border)',
            borderRadius: 12,
            height: 48,
            color: 'var(--sidebar-text)',
          }}
        />
      </div>

      {/* 简介 */}
      <div style={{ marginBottom: 28 }}>
        <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13, marginBottom: 6, display: 'block' }}>
          个人简介
        </Text>
        <TextArea
          placeholder="写一句话介绍自己..."
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          maxLength={200}
          showCount
          style={{
            background: 'var(--sidebar-hover)',
            border: '1px solid var(--sidebar-border)',
            borderRadius: 12,
            color: 'var(--sidebar-text)',
            resize: 'none',
          }}
        />
      </div>

      <Button
        type="primary"
        onClick={handleSave}
        loading={loading}
        style={{
          height: 48,
          borderRadius: 12,
          fontSize: 15,
          fontWeight: 600,
          background: BLUE,
          border: 'none',
          boxShadow: '0 4px 20px rgba(48, 80, 255, 0.35)',
          padding: '0 40px',
        }}
      >
        保存资料
      </Button>
    </div>
  );
}

// ════════════════════════════════════════
// Tab 2: 账户安全
// ════════════════════════════════════════
function SecurityTab() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [pwdLoading, setPwdLoading] = useState(false);
  const [pwdForm] = Form.useForm();
  const { message } = App.useApp();

  const handleChangePassword = async (values: { old_password: string; new_password: string }) => {
    setPwdLoading(true);
    try {
      await authApi.changePassword(values.old_password, values.new_password);
      message.success('密码修改成功，请重新登录');
      logout();
      navigate('/');
    } catch (err: any) {
      message.error(err.response?.data?.detail || '修改失败');
    } finally {
      setPwdLoading(false);
    }
  };

  return (
    <Row gutter={[40, 32]}>
      {/* 修改密码 */}
      <Col xs={24} md={12}>
        <Title level={5} style={{ color: 'var(--sidebar-text)', marginBottom: 20 }}>
          修改密码
        </Title>
        <Form
          form={pwdForm}
          layout="vertical"
          onFinish={handleChangePassword}
          style={{ maxWidth: 400 }}
        >
          <Form.Item
            name="old_password"
            label={<Text style={{ color: 'var(--sidebar-muted)' }}>原密码</Text>}
            rules={[{ required: true, message: '请输入原密码' }]}
          >
            <Input.Password
              style={{
                borderRadius: 12,
                height: 48,
                background: 'var(--sidebar-hover)',
                border: '1px solid var(--sidebar-border)',
              }}
            />
          </Form.Item>
          <Form.Item
            name="new_password"
            label={<Text style={{ color: 'var(--sidebar-muted)' }}>新密码</Text>}
            rules={[
              { required: true, message: '请输入新密码' },
              { min: 6, message: '至少 6 个字符' },
            ]}
          >
            <Input.Password
              style={{
                borderRadius: 12,
                height: 48,
                background: 'var(--sidebar-hover)',
                border: '1px solid var(--sidebar-border)',
              }}
            />
          </Form.Item>
          <Form.Item
            name="confirm"
            label={<Text style={{ color: 'var(--sidebar-muted)' }}>确认新密码</Text>}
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
            <Input.Password
              style={{
                borderRadius: 12,
                height: 48,
                background: 'var(--sidebar-hover)',
                border: '1px solid var(--sidebar-border)',
              }}
            />
          </Form.Item>
          <Form.Item style={{ marginTop: 24 }}>
            <Button
              type="primary"
              htmlType="submit"
              loading={pwdLoading}
              className="btn-press"
              style={{
                height: 48,
                borderRadius: 12,
                fontWeight: 600,
                fontSize: 15,
                border: 'none',
                background: BLUE,
                boxShadow: '0 4px 20px rgba(48, 80, 255, 0.35)',
                padding: '0 40px',
              }}
            >
              确认修改
            </Button>
          </Form.Item>
        </Form>
      </Col>

      {/* 账户信息 */}
      <Col xs={24} md={12}>
        <Title level={5} style={{ color: 'var(--sidebar-text)', marginBottom: 20 }}>
          账户信息
        </Title>
        <Card
          className="card-lift"
          style={{
            borderRadius: 16,
            border: '1px solid var(--sidebar-border)',
            background: 'var(--sidebar-bg)',
          }}
        >
          <Descriptions column={1} size="small" labelStyle={{ color: 'var(--sidebar-muted)', paddingBottom: 12 }}>
            <Descriptions.Item label="用户名">
              <Text style={{ color: 'var(--sidebar-text)' }}>{user?.username}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="角色">
              <Tag color={user?.role === 'admin' ? 'blue' : 'default'}>
                {user?.role === 'admin' ? '管理员' : '普通用户'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="昵称">
              <Text style={{ color: 'var(--sidebar-text)' }}>{user?.nickname || '未设置'}</Text>
            </Descriptions.Item>
            <Descriptions.Item label="简介">
              <Text style={{ color: 'var(--sidebar-text)' }}>{user?.bio || '未设置'}</Text>
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* 退出登录 */}
        <Card
          className="card-lift"
          style={{
            borderRadius: 16,
            border: '1px solid rgba(239, 68, 68, 0.2)',
            background: 'color-mix(in srgb, var(--content-bg) 98%, #EF4444)',
            marginTop: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
            <Space>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'rgba(239, 68, 68, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                <LogoutOutlined style={{ color: '#EF4444', fontSize: 18 }} />
              </div>
              <div>
                <Text style={{ color: '#EF4444', display: 'block', fontWeight: 600, fontSize: 14 }}>
                  退出登录
                </Text>
                <Text style={{ color: 'var(--sidebar-muted)', fontSize: 12 }}>
                  退出当前账户，返回登录页面
                </Text>
              </div>
            </Space>
            <Popconfirm
              title="确认退出登录？"
              description="退出后需要重新登录"
              onConfirm={() => { logout(); navigate('/'); }}
              okText="退出"
              cancelText="取消"
              okButtonProps={{ danger: true }}
            >
              <Button
                danger
                type="primary"
                className="btn-press"
                style={{
                  borderRadius: 10,
                  fontWeight: 600,
                  height: 40,
                  padding: '0 24px',
                }}
              >
                退出登录
              </Button>
            </Popconfirm>
          </div>
        </Card>
      </Col>
    </Row>
  );
}

// ════════════════════════════════════════
// Tab 3: 使用统计 + 最近会话（AnimatedList）
// ════════════════════════════════════════
function StatsTab() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<systemApi.UserStats | null>(null);
  const [sysInfo, setSysInfo] = useState<systemApi.SystemInfo | null>(null);
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      systemApi.getUserStats(),
      systemApi.getSystemInfo(),
      chatApi.getConversations(1),
    ])
      .then(([s, info, conv]) => {
        setStats(s);
        setSysInfo(info);
        setConversations(conv.items.slice(0, 20));
      })
      .catch(() => { /* ignore */ })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div style={{ textAlign: 'center', padding: 60 }}><Spin /></div>;
  }

  const animateItems = conversations.map((c) => c.title);

  return (
    <div>
      {/* 统计卡片 */}
      {stats && (
        <>
          <Row gutter={[16, 16]}>
            <Col xs={12} sm={6}>
              <Card size="small" className="card-lift stat-animate" style={{ borderRadius: 12, border: '1px solid var(--sidebar-border)', background: 'var(--sidebar-bg)' }}>
                <Statistic
                  title={<Text style={{ color: 'var(--sidebar-muted)' }}>总对话数</Text>}
                  value={stats.total_conversations}
                  prefix={<MessageOutlined style={{ color: BLUE }} />}
                  valueStyle={{ color: 'var(--sidebar-text)', fontSize: 26 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6}>
              <Card size="small" className="card-lift stat-animate" style={{ borderRadius: 12, border: '1px solid var(--sidebar-border)', background: 'var(--sidebar-bg)' }}>
                <Statistic
                  title={<Text style={{ color: 'var(--sidebar-muted)' }}>总消息数</Text>}
                  value={stats.total_messages}
                  prefix={<CommentOutlined style={{ color: '#10B981' }} />}
                  valueStyle={{ color: 'var(--sidebar-text)', fontSize: 26 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6}>
              <Card size="small" className="card-lift stat-animate" style={{ borderRadius: 12, border: '1px solid var(--sidebar-border)', background: 'var(--sidebar-bg)' }}>
                <Statistic
                  title={<Text style={{ color: 'var(--sidebar-muted)' }}>我的提问</Text>}
                  value={stats.user_messages}
                  prefix={<UserOutlined style={{ color: '#F59E0B' }} />}
                  valueStyle={{ color: 'var(--sidebar-text)', fontSize: 26 }}
                />
              </Card>
            </Col>
            <Col xs={12} sm={6}>
              <Card size="small" className="card-lift stat-animate" style={{ borderRadius: 12, border: '1px solid var(--sidebar-border)', background: 'var(--sidebar-bg)' }}>
                <Statistic
                  title={<Text style={{ color: 'var(--sidebar-muted)' }}>AI 回答</Text>}
                  value={stats.assistant_messages}
                  prefix={<RobotOutlined style={{ color: '#8B5CF6' }} />}
                  valueStyle={{ color: 'var(--sidebar-text)', fontSize: 26 }}
                />
              </Card>
            </Col>
          </Row>

          <Divider style={{ margin: '20px 0 12px', borderColor: 'var(--sidebar-border)' }} />

          {/* 时间信息 */}
          <div style={{ display: 'flex', gap: 24, marginBottom: 24, flexWrap: 'wrap' }}>
            {stats.last_active_at && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ClockCircleOutlined style={{ color: 'var(--sidebar-muted)' }} />
                <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13 }}>最近活动：</Text>
                <Text style={{ color: 'var(--sidebar-text)', fontSize: 13 }}>
                  {stats.last_active_at}
                </Text>
              </div>
            )}
            {stats.account_created_at && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <ClockCircleOutlined style={{ color: 'var(--sidebar-muted)' }} />
                <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13 }}>注册时间：</Text>
                <Text style={{ color: 'var(--sidebar-text)', fontSize: 13 }}>
                  {stats.account_created_at}
                </Text>
              </div>
            )}
            {sysInfo && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <CloudServerOutlined style={{ color: 'var(--sidebar-muted)' }} />
                <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13 }}>运行时长：</Text>
                <Text style={{ color: 'var(--sidebar-text)', fontSize: 13 }}>
                  {fmtUptime(sysInfo.server_uptime_seconds)}
                </Text>
              </div>
            )}
          </div>
        </>
      )}

      {/* 最近会话 - AnimatedList */}
      <div style={{ marginTop: 8 }}>
        <Title level={5} style={{ color: 'var(--sidebar-text)', marginBottom: 12 }}>
          最近对话
        </Title>
        {animateItems.length > 0 ? (
          <AnimatedList
            items={animateItems}
            onItemSelect={(item, index) => {
              const conv = conversations[index];
              if (conv) navigate(`/chat/${conv.id}`);
            }}
            showGradients={true}
            enableArrowNavigation={true}
            displayScrollbar={true}
            renderItem={(item, index, selected) => (
              <div
                className={`animated-list-item ${selected ? 'selected' : ''}`}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '12px 16px',
                }}
              >
                <div style={{
                  width: 32,
                  height: 32,
                  borderRadius: 8,
                  background: selected
                    ? `linear-gradient(135deg, ${BLUE}, #4B6BFF)`
                    : 'var(--sidebar-icon-bg)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <MessageOutlined style={{ color: selected ? '#fff' : 'var(--sidebar-icon-color)', fontSize: 14 }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <Text
                    ellipsis
                    style={{
                      color: 'var(--sidebar-text)',
                      fontSize: 13,
                      fontWeight: selected ? 600 : 500,
                    }}
                  >
                    {item}
                  </Text>
                  <Text
                    style={{
                      color: 'var(--sidebar-muted)',
                      fontSize: 11,
                      display: 'block',
                      marginTop: 2,
                    }}
                  >
                    {conversations[index]?.message_count || 0} 条消息
                  </Text>
                </div>
                <Text style={{ color: 'var(--sidebar-muted)', fontSize: 11 }}>
                  {conversations[index]?.updated_at
                    ? new Date(conversations[index].updated_at).toLocaleDateString('zh-CN')
                    : ''}
                </Text>
              </div>
            )}
          />
        ) : (
          <Empty description="暂无对话记录" style={{ padding: 40 }} />
        )}
      </div>
    </div>
  );
}

// ════════════════════════════════════════
// Tab 4: 系统与快捷键
// ════════════════════════════════════════
function SystemTab() {
  const { isDark, toggle: toggleTheme } = useThemeStore();
  const [sysInfo, setSysInfo] = useState<systemApi.SystemInfo | null>(null);

  useEffect(() => {
    systemApi.getSystemInfo()
      .then(setSysInfo)
      .catch(() => { /* ignore */ });
  }, []);

  const shortcutGroups = [
    {
      group: '聊天',
      items: [
        { keys: ['Enter'], desc: '发送消息' },
        { keys: ['Shift', 'Enter'], desc: '换行' },
      ],
    },
    {
      group: '侧边栏',
      items: [
        { keys: ['Ctrl', 'B'], desc: '切换侧边栏折叠' },
        { keys: ['Ctrl', 'N'], desc: '新建对话' },
        { keys: ['/'], desc: '聚焦搜索框' },
      ],
    },
    {
      group: '导航',
      items: [
        { keys: ['Ctrl', 'K'], desc: '搜索对话' },
        { keys: ['Escape'], desc: '关闭弹窗' },
      ],
    },
    {
      group: '通用',
      items: [
        { keys: ['Ctrl', 'D'], desc: '切换深色模式' },
        { keys: ['?'], desc: '显示此帮助' },
      ],
    },
  ];

  const KBD_STYLE: React.CSSProperties = {
    display: 'inline-block',
    padding: '2px 8px',
    fontSize: 12,
    fontFamily: 'inherit',
    background: 'var(--sidebar-hover)',
    border: '1px solid var(--sidebar-border)',
    borderRadius: 6,
    color: 'var(--sidebar-text)',
    fontWeight: 500,
    minWidth: 28,
    textAlign: 'center',
  };

  return (
    <Row gutter={[40, 32]}>
      {/* 系统信息 */}
      <Col xs={24} md={12}>
        <Title level={5} style={{ color: 'var(--sidebar-text)', marginBottom: 20 }}>
          系统信息
        </Title>
        {sysInfo ? (
          <Card
            className="card-lift"
            style={{
              borderRadius: 16,
              border: '1px solid var(--sidebar-border)',
              background: 'var(--sidebar-bg)',
            }}
          >
            <Descriptions column={1} size="small" labelStyle={{ color: 'var(--sidebar-muted)', paddingBottom: 12 }}>
              <Descriptions.Item label={<><CodeOutlined /> 系统版本</>}>
                <Text code style={{ color: 'var(--sidebar-text)' }}>v{sysInfo.version}</Text>
              </Descriptions.Item>
              <Descriptions.Item label={<><RocketOutlined /> LLM 模型</>}>
                <Tag color={PROVIDER_COLORS[sysInfo.llm_provider] || 'default'}>
                  {PROVIDER_LABELS[sysInfo.llm_provider] || sysInfo.llm_provider}
                </Tag>
                <Text style={{ marginLeft: 8, fontSize: 13, color: 'var(--sidebar-text)' }}>
                  {sysInfo.llm_model}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={<><DatabaseOutlined /> 嵌入模型</>}>
                <Text style={{ fontSize: 13, color: 'var(--sidebar-text)' }}>
                  {sysInfo.embedding_provider === 'openai' ? 'OpenAI' : '本地'} / {sysInfo.embedding_model}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label={<><DatabaseOutlined /> 知识库文档</>}>
                <Text strong style={{ color: 'var(--sidebar-text)' }}>{sysInfo.total_documents}</Text>
                <Text style={{ color: 'var(--sidebar-muted)' }}> 篇</Text>
              </Descriptions.Item>
              {sysInfo.total_users > 0 && (
                <Descriptions.Item label={<><TeamOutlined /> 注册用户</>}>
                  <Text strong style={{ color: 'var(--sidebar-text)' }}>{sysInfo.total_users}</Text>
                  <Text style={{ color: 'var(--sidebar-muted)' }}> 人</Text>
                </Descriptions.Item>
              )}
              <Descriptions.Item label={<><CloudServerOutlined /> 运行时长</>}>
                {fmtUptime(sysInfo.server_uptime_seconds)}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        ) : (
          <Card style={{ borderRadius: 16, border: '1px solid var(--sidebar-border)' }}>
            <Spin />
          </Card>
        )}

        {/* 深色模式 */}
        <Card
          className="card-lift"
          style={{
            borderRadius: 16,
            border: '1px solid var(--sidebar-border)',
            background: 'var(--sidebar-bg)',
            marginTop: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Space>
              <MoonOutlined style={{ color: 'var(--sidebar-icon-color)', fontSize: 18 }} />
              <div>
                <Text style={{ color: 'var(--sidebar-text)', display: 'block', fontWeight: 500 }}>
                  深色模式
                </Text>
                <Text style={{ color: 'var(--sidebar-muted)', fontSize: 12 }}>
                  切换深色 / 浅色主题
                </Text>
              </div>
            </Space>
            <Switch
              checked={isDark}
              onChange={toggleTheme}
              style={{ background: isDark ? BLUE : '#CBD5E1' }}
            />
          </div>
        </Card>
      </Col>

      {/* 快捷键 */}
      <Col xs={24} md={12}>
        <Title level={5} style={{ color: 'var(--sidebar-text)', marginBottom: 20 }}>
          快捷键
        </Title>
        <Card
          className="card-lift"
          style={{
            borderRadius: 16,
            border: '1px solid var(--sidebar-border)',
            background: 'var(--sidebar-bg)',
          }}
        >
          {shortcutGroups.map((group, gi) => (
            <div key={gi}>
              {gi > 0 && <Divider style={{ margin: '12px 0', borderColor: 'var(--sidebar-border)' }} />}
              <Text style={{ color: BLUE, fontSize: 13, fontWeight: 600, display: 'block', marginBottom: 12 }}>
                {group.group}
              </Text>
              {group.items.map((item, ii) => (
                <div
                  key={ii}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 0',
                  }}
                >
                  <Text style={{ color: 'var(--sidebar-muted)', fontSize: 13 }}>{item.desc}</Text>
                  <Space size={4}>
                    {item.keys.map((key, ki) => (
                      <span key={ki}>
                        {ki > 0 && <Text style={{ color: 'var(--sidebar-border)', margin: '0 2px' }}>+</Text>}
                        <kbd style={KBD_STYLE}>{key}</kbd>
                      </span>
                    ))}
                  </Space>
                </div>
              ))}
            </div>
          ))}
        </Card>
      </Col>
    </Row>
  );
}

// ════════════════════════════════════════
// 主页面
// ════════════════════════════════════════
function ProfileContent() {
  const [activeTab, setActiveTab] = useState('profile');

  const tabItems = [
    {
      key: 'profile',
      label: '个人资料',
      icon: <UserOutlined />,
      children: <div className="tab-content-wrapper tab-content-enter"><ProfileTab /></div>,
    },
    {
      key: 'security',
      label: '账户安全',
      icon: <KeyOutlined />,
      children: <div className="tab-content-wrapper tab-content-enter"><SecurityTab /></div>,
    },
    {
      key: 'stats',
      label: '使用统计',
      icon: <BarChartOutlined />,
      children: <div className="tab-content-wrapper tab-content-enter"><StatsTab /></div>,
    },
    {
      key: 'system',
      label: '系统与快捷键',
      icon: <InfoCircleOutlined />,
      children: <div className="tab-content-wrapper tab-content-enter"><SystemTab /></div>,
    },
  ];

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--content-bg)',
    }} className="page-enter">
      {/* 页面头部 */}
      <div style={{
        padding: '20px 32px 0',
      }}>
        <div>
          <Title level={4} style={{ margin: 0, color: 'var(--sidebar-text)' }}>
            个人中心
          </Title>
          <Text style={{ color: 'var(--sidebar-muted)', fontSize: 12 }}>
            管理您的账户设置和个人信息
          </Text>
        </div>
      </div>

      {/* Tab 内容区 */}
      <div style={{ flex: 1, overflow: 'auto', padding: '0 32px 32px' }}>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            setActiveTab(key);
            // 触发 tab 内容动画
            const content = document.querySelector('.tab-content-wrapper');
            if (content) {
              content.classList.remove('tab-content-enter');
              void (content as HTMLElement).offsetWidth;
              content.classList.add('tab-content-enter');
            }
          }}
          tabPosition="left"
          items={tabItems}
          style={{ height: '100%', marginTop: 8 }}
          tabBarStyle={{ minWidth: 160 }}
          size="large"
        />
      </div>
    </div>
  );
}

export default function Profile() {
  return (
    <MainLayout>
      <ProfileContent />
    </MainLayout>
  );
}
