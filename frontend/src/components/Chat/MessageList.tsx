/** 消息列表容器 */
import { useEffect, useRef } from 'react';
import { Spin } from 'antd';
import { MessageOutlined } from '@ant-design/icons';
import MessageItem from './MessageItem';
import type { MessageItem as MessageItemType } from '../../types';

interface MessageListProps {
  messages: MessageItemType[];
  loading: boolean;
  streaming: boolean;
}

export default function MessageList({ messages, loading, streaming }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Spin tip="加载中..." />
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: '#e6f4ff', display: 'flex',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <MessageOutlined style={{ fontSize: 36, color: '#1677ff' }} />
        </div>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 600, color: '#333' }}>开始新的对话</div>
          <div style={{ color: '#999', marginTop: 8, fontSize: 14 }}>
            输入您的问题，AI 助手将根据知识库内容为您解答
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="message-list" style={{ flex: 1, overflow: 'auto' }}>
      {messages.map((msg) => (
        <MessageItem
          key={msg.id}
          message={msg}
          isStreaming={streaming && msg.role === 'assistant' && msg === messages[messages.length - 1]}
        />
      ))}
      <div ref={bottomRef} />
    </div>
  );
}
