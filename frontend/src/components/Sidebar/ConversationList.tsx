/** 会话列表面板 — 蓝白主题 / 时间分组 / 企业级交互 */
import { useEffect, useState, useCallback, useRef, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, Typography, Popconfirm, Input, type InputRef, Empty, Spin, Tooltip, Space } from 'antd';
import {
  PlusOutlined, DeleteOutlined, SearchOutlined,
  MessageOutlined, EditOutlined, FileTextOutlined,
} from '@ant-design/icons';
import * as chatApi from '../../api/chat';
import type { ConversationItem } from '../../types';
import { formatRelativeTime, getConversationGroup } from '../../utils/format';
import NewConversationModal from './NewConversationModal';

const { Text } = Typography;

export default function ConversationList() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page] = useState(1);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const editRef = useRef<InputRef>(null);
  const [newModalOpen, setNewModalOpen] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const loadConversations = useCallback(async (p: number, q?: string) => {
    setLoading(true);
    try {
      if (q) {
        const res = await chatApi.searchConversations(q);
        setConversations(res.items);
      } else {
        const res = await chatApi.getConversations(p);
        setConversations(res.items);
      }
    } catch (e) {
      console.warn('加载会话列表失败', e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations(page);
  }, [page, loadConversations]);

  // 监听自定义事件：新对话创建时刷新列表
  useEffect(() => {
    const handler = () => loadConversations(page);
    window.addEventListener('conversation-created', handler);
    return () => window.removeEventListener('conversation-created', handler);
  }, [page, loadConversations]);

  // ─── 智能新建对话 ───
  // 无活跃对话 → 直接创建并跳转；已有活跃对话 → 弹窗命名
  const handleNew = async () => {
    if (id) {
      setNewModalOpen(true);
    } else {
      try {
        const conv = await chatApi.createConversation();
        const newItem: ConversationItem = {
          ...conv,
          message_count: 0,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        setConversations((prev) => [newItem, ...prev]);
        navigate(`/chat/${conv.id}`);
      } catch (e) {
        console.warn('创建对话失败', e);
      }
    }
  };

  const handleCreated = (conv: { id: number; title: string }) => {
    setConversations((prev) => {
      const newItem: ConversationItem = {
        ...conv,
        message_count: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return [newItem, ...prev];
    });
    navigate(`/chat/${conv.id}`);
  };

  const handleDelete = async (convId: number) => {
    try {
      await chatApi.deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (Number(id) === convId) {
        navigate('/chat');
      }
    } catch (e) {
      console.warn('删除对话失败', e);
    }
  };

  // ─── 搜索防抖 ───
  const debouncedSearch = useCallback((value: string) => {
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      if (value) {
        loadConversations(1, value);
      } else {
        loadConversations(1);
      }
    }, 300);
  }, [loadConversations]);

  const handleSearch = (value: string) => {
    setSearch(value);
    debouncedSearch(value);
  };

  // ─── 重命名 ───
  const startRename = (conv: ConversationItem) => {
    setEditingId(conv.id);
    setEditValue(conv.title);
    setTimeout(() => editRef.current?.focus(), 50);
  };

  const submitRename = async () => {
    if (editingId === null) return;
    const title = editValue.trim();
    if (!title) {
      setEditingId(null);
      return;
    }
    try {
      await chatApi.updateConversation(editingId, title);
      setConversations((prev) =>
        prev.map((c) => (c.id === editingId ? { ...c, title } : c))
      );
    } catch (e) {
      console.warn('重命名失败', e);
    }
    setEditingId(null);
  };

  const cancelRename = () => setEditingId(null);

  // ─── 对话按时间分组 ───
  const groupedConversations = useMemo(() => {
    const groups: Record<string, ConversationItem[]> = {
      '今天': [],
      '昨天': [],
      '最近七天': [],
      '最近一个月': [],
      '更早': [],
    };
    conversations.forEach((conv) => {
      const key = getConversationGroup(conv.updated_at);
      if (groups[key]) groups[key].push(conv);
    });
    return Object.entries(groups).filter(([, items]) => items.length > 0);
  }, [conversations]);

  const totalCount = conversations.length;

  // ─── 渲染单个对话项 ───
  const renderItem = (item: ConversationItem) => {
    const isSelected = Number(id) === item.id;
    return (
      <div
        key={item.id}
        onClick={() => navigate(`/chat/${item.id}`)}
        className={`conv-list-item ${isSelected ? 'selected' : ''}`}
        style={{
          cursor: 'pointer',
          padding: '12px 14px',
          background: isSelected ? 'var(--sidebar-hover)' : 'transparent',
          borderLeft: '3px solid transparent',
          borderBottom: '1px solid var(--sidebar-border)',
          transition: 'background 0.15s',
          display: 'flex',
          alignItems: 'flex-start',
          gap: 12,
        }}
        onMouseEnter={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLElement).style.background = 'var(--sidebar-hover)';
          }
        }}
        onMouseLeave={(e) => {
          if (!isSelected) {
            (e.currentTarget as HTMLElement).style.background = 'transparent';
          }
        }}
      >
        {/* 头像图标 */}
        <div style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          background: isSelected
            ? 'linear-gradient(135deg, #3050FF, #4B6BFF)'
            : 'var(--sidebar-icon-bg)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          marginTop: 1,
        }}>
          <MessageOutlined style={{
            fontSize: 16,
            color: isSelected ? '#fff' : 'var(--sidebar-icon-color)',
          }} />
        </div>

        {/* 文字内容区 */}
        <div style={{ flex: 1, minWidth: 0 }}>
          {/* 标题行 + 操作按钮 */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {editingId === item.id ? (
              <Input
                ref={editRef}
                size="small"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onPressEnter={submitRename}
                onBlur={submitRename}
                onKeyDown={(e) => { if (e.key === 'Escape') cancelRename(); }}
                style={{ width: '100%', borderRadius: 6 }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <>
                <Text
                  ellipsis
                  style={{
                    maxWidth: 130,
                    cursor: 'pointer',
                    color: isSelected ? '#3050FF' : 'var(--sidebar-text)',
                    fontWeight: isSelected ? 600 : 500,
                    fontSize: 14,
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    startRename(item);
                  }}
                >
                  {item.title}
                </Text>
                <Space size={2}>
                  <Tooltip title="重命名">
                    <EditOutlined
                      onClick={(e) => {
                        e.stopPropagation();
                        startRename(item);
                      }}
                      style={{
                        color: 'var(--sidebar-muted)',
                        fontSize: 13,
                        opacity: 0,
                        transition: 'opacity 0.2s',
                      }}
                      className="edit-icon"
                    />
                  </Tooltip>
                  <Popconfirm
                    title="确认删除?"
                    description="该操作不可恢复"
                    onConfirm={() => handleDelete(item.id)}
                    onCancel={() => {}}
                    okText="删除"
                    cancelText="取消"
                  >
                    <Tooltip title="删除会话">
                      <DeleteOutlined
                        onClick={(e) => e.stopPropagation()}
                        style={{ color: 'var(--sidebar-muted)', fontSize: 15 }}
                      />
                    </Tooltip>
                  </Popconfirm>
                </Space>
              </>
            )}
          </div>

          {/* 元信息行 */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
            <Text type="secondary" style={{ fontSize: 11, color: 'var(--sidebar-muted)' }}>
              {item.message_count} 条消息
            </Text>
            <span style={{ color: 'var(--sidebar-muted)', fontSize: 10 }}>·</span>
            <Text type="secondary" style={{ fontSize: 11, color: 'var(--sidebar-muted)' }}>
              {formatRelativeTime(item.updated_at)}
            </Text>
            {item.notes && (
              <>
                <span style={{ color: 'var(--sidebar-muted)', fontSize: 10 }}>·</span>
                <Tooltip title={item.notes}>
                  <FileTextOutlined style={{ color: 'var(--sidebar-muted)', fontSize: 11 }} />
                </Tooltip>
              </>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden' }}>
        {/* 新建对话按钮 */}
        <div style={{ padding: '12px 14px 8px' }}>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            block
            onClick={handleNew}
            style={{
              height: 44,
              borderRadius: 12,
              fontSize: 15,
              fontWeight: 600,
              background: 'linear-gradient(135deg, #3050FF, #4B6BFF)',
              border: 'none',
              boxShadow: '0 4px 16px rgba(48, 80, 255, 0.3)',
              transition: 'all 0.2s',
            }}
          >
            新建对话
          </Button>
        </div>

        {/* 搜索框 */}
        <div style={{ padding: '4px 14px 10px' }}>
          <Input
            prefix={<SearchOutlined style={{ color: 'var(--sidebar-muted)' }} />}
            placeholder="搜索会话..."
            allowClear
            value={search}
            onChange={(e) => {
              const val = e.target.value;
              setSearch(val);
              if (!val) debouncedSearch('');
            }}
            onPressEnter={() => handleSearch(search)}
            style={{
              borderRadius: 10,
              border: '1px solid var(--sidebar-border)',
              background: 'var(--sidebar-hover)',
              height: 38,
              color: 'var(--sidebar-text)',
            }}
          />
        </div>

        {/* 对话总数提示 */}
        {!search && totalCount > 0 && (
          <div style={{
            padding: '2px 14px 6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <Text style={{ fontSize: 11, color: 'var(--sidebar-muted)', fontWeight: 500 }}>
              共 {totalCount} 个对话
            </Text>
          </div>
        )}

        {/* 会话列表 — 滚动容器（始终显示滚动条） */}
        <div className="conv-scroll-container" style={{ flex: 1, overflowY: 'scroll', overflowX: 'hidden' }}>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
          ) : conversations.length === 0 ? (
            <Empty
              description={
                <div>
                  <div style={{ color: 'var(--sidebar-muted)', fontSize: 14 }}>暂无对话</div>
                  <div style={{ color: 'var(--sidebar-muted)', fontSize: 12, marginTop: 4 }}>
                    点击上方按钮开始新的对话
                  </div>
                </div>
              }
              style={{ padding: 40 }}
            />
          ) : (
            /* 按时间分组渲染 */
            <div>
              {groupedConversations.map(([groupName, items]) => (
                <div key={groupName}>
                  {/* 分组头 */}
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px 4px',
                  }}>
                    <Text style={{
                      fontSize: 11,
                      fontWeight: 600,
                      color: 'var(--sidebar-muted)',
                      textTransform: 'uppercase' as any,
                      letterSpacing: '0.8px',
                    }}>
                      {groupName}
                    </Text>
                    <div style={{
                      fontSize: 10,
                      color: 'var(--sidebar-muted)',
                      background: 'var(--sidebar-icon-bg)',
                      borderRadius: 8,
                      padding: '0 7px',
                      lineHeight: '18px',
                      minWidth: 18,
                      textAlign: 'center',
                      fontWeight: 500,
                    }}>
                      {items.length}
                    </div>
                  </div>
                  {/* 分组内对话项 */}
                  {items.map((item) => renderItem(item))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 新建对话弹窗 */}
      <NewConversationModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreated={handleCreated}
      />
    </>
  );
}
