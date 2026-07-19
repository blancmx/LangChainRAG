/** 单条消息（用户/AI） */
import { useState } from 'react';
import { Typography, Space, Button, Tooltip } from 'antd';
import { CopyOutlined, LikeOutlined, DislikeOutlined, UserOutlined } from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import type { MessageItem as MessageItemType } from '../../types';
import { markdownComponents } from '../../utils/markdown';
import SourceCard from './SourceCard';
import * as chatApi from '../../api/chat';

const { Text } = Typography;

interface MessageItemProps {
  message: MessageItemType;
  isStreaming?: boolean;
}

export default function MessageItem({ message, isStreaming }: MessageItemProps) {
  const [feedback, setFeedback] = useState(message.feedback);
  const isUser = message.role === 'user';

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
  };

  const handleFeedback = async (value: number) => {
    const newValue = feedback === value ? 0 : value;
    setFeedback(newValue);
    try {
      await chatApi.sendFeedback(message.id, newValue);
    } catch {
      setFeedback(feedback); // rollback
    }
  };

  return (
    <div style={{
      display: 'flex',
      gap: 12,
      padding: '16px 24px',
      background: isUser ? 'transparent' : '#fafafa',
      borderBottom: '1px solid #f0f0f0',
    }}>
      <div style={{
        width: 32, height: 32, borderRadius: 6,
        background: isUser ? '#1677ff' : '#52c41a',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0, color: '#fff', fontSize: 14,
      }}>
        {isUser ? <UserOutlined /> : 'AI'}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <Text strong style={{ fontSize: 13, marginBottom: 4, display: 'block' }}>
          {isUser ? '您' : 'AI 助手'}
        </Text>

        <div className="markdown-content" style={{ lineHeight: 1.7, fontSize: 14 }}>
          {isUser ? (
            <Text>{message.content}</Text>
          ) : (
            <>
              <ReactMarkdown components={markdownComponents}>
                {message.content || (isStreaming ? '' : '...')}
              </ReactMarkdown>
              {isStreaming && message.role === 'assistant' && (
                <span className="streaming-cursor" />
              )}
            </>
          )}
        </div>

        {!isUser && message.sources && message.sources.length > 0 && (
          <SourceCard sources={message.sources} />
        )}

        {!isUser && !isStreaming && message.content && (
          <Space size={4} style={{ marginTop: 8 }}>
            <Tooltip title="复制">
              <Button type="text" size="small" icon={<CopyOutlined />} onClick={handleCopy} />
            </Tooltip>
            <Tooltip title="有帮助">
              <Button
                type="text" size="small"
                icon={<LikeOutlined />}
                onClick={() => handleFeedback(1)}
                style={{ color: feedback === 1 ? '#1677ff' : undefined }}
              />
            </Tooltip>
            <Tooltip title="没帮助">
              <Button
                type="text" size="small"
                icon={<DislikeOutlined />}
                onClick={() => handleFeedback(-1)}
                style={{ color: feedback === -1 ? '#ff4d4f' : undefined }}
              />
            </Tooltip>
          </Space>
        )}
      </div>
    </div>
  );
}
