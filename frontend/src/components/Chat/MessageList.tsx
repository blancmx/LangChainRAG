/** 消息列表容器 — 蓝白主题 */
import { useEffect, useRef } from 'react';
import { Spin } from 'antd';
import { RobotOutlined } from '@ant-design/icons';
import MessageItem from './MessageItem';
import type { MessageItem as MessageItemType } from '../../types';

interface MessageListProps {
  messages: MessageItemType[];
  loading: boolean;
  streaming: boolean;
  onSend?: (content: string) => void;
}

export default function MessageList({ messages, loading, streaming, onSend }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  if (loading) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        padding: 24,
        justifyContent: 'center',
      }}>
        {[1, 2, 3].map((i) => (
          <div key={i} style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            justifyContent: i % 2 === 1 ? 'flex-start' : 'flex-end',
            animation: `fadeInUp 0.4s ease-out ${0.1 * i}s both`,
          }}>
            {i % 2 === 1 && <div className="shimmer" style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0 }} />}
            <div className="shimmer" style={{
              width: `${40 + Math.random() * 30}%`,
              height: 60,
              borderRadius: 16,
              borderBottomLeftRadius: i % 2 === 1 ? 4 : 16,
              borderBottomRightRadius: i % 2 === 1 ? 16 : 4,
            }} />
            {i % 2 === 0 && <div className="shimmer" style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0 }} />}
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 20,
        padding: 40,
      }}>
        {/* 图标 */}
        <div className="page-enter" style={{
          width: 96,
          height: 96,
          borderRadius: 24,
          background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 8px 24px rgba(48, 80, 255, 0.08)',
        }}>
          <RobotOutlined style={{ fontSize: 42, color: '#3050FF' }} />
        </div>

        {/* 标题 */}
        <div className="page-enter page-enter-delay-1" style={{ textAlign: 'center' }}>
          <div style={{
            fontSize: 20,
            fontWeight: 700,
            color: '#0F172A',
            marginBottom: 8,
          }}>
            开始新的对话
          </div>
          <div style={{
            color: '#94A3B8',
            fontSize: 14,
            lineHeight: 1.6,
            maxWidth: 360,
          }}>
            AI 助手将根据知识库内容为您解答问题
            <br />
            输入您的问题，开始智能问答
          </div>
        </div>

        {/* 快捷提示 */}
        <div style={{
          display: 'flex',
          gap: 8,
          marginTop: 8,
          flexWrap: 'wrap',
          justifyContent: 'center',
        }}>
          {['什么是 RAG？', '如何上传文档？', '支持哪些文件格式？'].map((q, i) => (
            <div
              key={q}
              onClick={() => onSend?.(q)}
              className="card-lift"
              style={{
                padding: '8px 18px',
                borderRadius: 20,
                background: '#F8FAFC',
                border: '1px solid #E2E8F0',
                color: '#64748B',
                fontSize: 13,
                cursor: 'pointer',
                transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                animation: `fadeInUp 0.4s ease-out ${0.1 + i * 0.08}s both`,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#EEF2FF';
                e.currentTarget.style.borderColor = '#3050FF';
                e.currentTarget.style.color = '#3050FF';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#F8FAFC';
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.color = '#64748B';
              }}
            >
              {q}
            </div>
          ))}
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
