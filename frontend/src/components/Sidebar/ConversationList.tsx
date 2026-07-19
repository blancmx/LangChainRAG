/** 会话列表面板 */
import { useEffect, useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button, List, Typography, Popconfirm, Input, Empty, Spin } from 'antd';
import { PlusOutlined, DeleteOutlined, SearchOutlined, MessageOutlined } from '@ant-design/icons';
import * as chatApi from '../../api/chat';
import type { ConversationItem } from '../../types';
import { formatRelativeTime } from '../../utils/format';

const { Text } = Typography;

export default function ConversationList() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [page] = useState(1);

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
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConversations(page);
  }, [page, loadConversations]);

  const handleNew = async () => {
    try {
      const conv = await chatApi.createConversation();
      setConversations((prev) => [{ ...conv, message_count: 0 }, ...prev]);
      navigate(`/chat/${conv.id}`);
    } catch { /* ignore */ }
  };

  const handleDelete = async (convId: number) => {
    try {
      await chatApi.deleteConversation(convId);
      setConversations((prev) => prev.filter((c) => c.id !== convId));
      if (Number(id) === convId) {
        navigate('/chat');
      }
    } catch { /* ignore */ }
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    if (value) {
      loadConversations(1, value);
    } else {
      loadConversations(1);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '8px 12px' }}>
        <Button type="primary" icon={<PlusOutlined />} block onClick={handleNew}>
          新建对话
        </Button>
      </div>
      <div style={{ padding: '0 12px 8px' }}>
        <Input
          prefix={<SearchOutlined />}
          placeholder="搜索会话..."
          allowClear
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (!e.target.value) loadConversations(1);
          }}
          onPressEnter={() => handleSearch(search)}
        />
      </div>
      <div style={{ flex: 1, overflow: 'auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><Spin /></div>
        ) : conversations.length === 0 ? (
          <Empty description="暂无对话" style={{ padding: 40 }} />
        ) : (
          <List
            dataSource={conversations}
            renderItem={(item) => (
              <List.Item
                onClick={() => navigate(`/chat/${item.id}`)}
                style={{
                  cursor: 'pointer',
                  padding: '10px 12px',
                  background: Number(id) === item.id ? '#e6f4ff' : 'transparent',
                  borderLeft: Number(id) === item.id ? '3px solid #1677ff' : '3px solid transparent',
                  transition: 'all 0.2s',
                }}
                actions={[
                  <Popconfirm
                    key="delete"
                    title="确认删除? 该操作不可恢复"
                    onConfirm={(e) => { e?.stopPropagation(); handleDelete(item.id); }}
                    onCancel={(e) => e?.stopPropagation()}
                  >
                    <DeleteOutlined
                      onClick={(e) => e.stopPropagation()}
                      style={{ color: '#999' }}
                    />
                  </Popconfirm>,
                ]}
              >
                <List.Item.Meta
                  avatar={<MessageOutlined style={{ fontSize: 16, color: '#1677ff' }} />}
                  title={
                    <Text ellipsis style={{ maxWidth: 180 }}>{item.title}</Text>
                  }
                  description={
                    <Text type="secondary" style={{ fontSize: 12 }}>
                      {item.message_count} 条消息 · {formatRelativeTime(item.updated_at)}
                    </Text>
                  }
                />
              </List.Item>
            )}
          />
        )}
      </div>
    </div>
  );
}
