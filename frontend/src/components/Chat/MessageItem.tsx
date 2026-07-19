/** 单条消息 — 聊天气泡风格，清楚区分用户/AI */
import { useState } from 'react';
import { Typography, Space, Button, Tooltip } from 'antd';
import {
  CopyOutlined, LikeOutlined, DislikeOutlined,
  UserOutlined, RobotOutlined,
} from '@ant-design/icons';
import ReactMarkdown from 'react-markdown';
import type { MessageItem as MessageItemType } from '../../types';
import { markdownComponents } from '../../utils/markdown';
import { formatTimeShort } from '../../utils/format';
import SourceCard from './SourceCard';
import * as chatApi from '../../api/chat';

const { Text } = Typography;

/** 入场动画样式（CSS 已移至 styles.css 的 .message-item-wrapper */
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
      setFeedback(feedback);
    }
  };

  // ─── 用户头像 ───
  const avatar = (
    <div style={{
      width: 36,
      height: 36,
      borderRadius: 10,
      background: isUser
        ? 'linear-gradient(135deg, #3050FF, #4B6BFF)'
        : 'linear-gradient(135deg, #10B981, #059669)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      color: '#fff',
      fontSize: 16,
      boxShadow: isUser
        ? '0 2px 8px rgba(48, 80, 255, 0.25)'
        : '0 2px 8px rgba(16, 185, 129, 0.25)',
    }}>
      {isUser ? <UserOutlined /> : <RobotOutlined />}
    </div>
  );

  // ─── 时间标签 ───
  const timeLabel = message.created_at
    ? formatTimeShort(message.created_at)
    : '';

  return (
    <>
      <div className="message-item-wrapper" style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: isUser ? 'flex-end' : 'flex-start',
        padding: '14px 24px',
        background: isUser ? 'var(--msg-user-bg)' : 'var(--msg-ai-bg)',
        borderBottom: '1px solid var(--msg-border)',
      }}>
      {/* 行内：头像 + 气泡 */}
      <div style={{
        display: 'flex',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-start',
        gap: 10,
        maxWidth: '85%',
      }}>
        {/* 头像 */}
        {avatar}

        {/* 气泡 */}
        <div style={{
          background: isUser
            ? 'linear-gradient(135deg, #3050FF 0%, #4B6BFF 100%)'
            : '#FFFFFF',
          borderRadius: isUser ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
          padding: '12px 16px',
          boxShadow: isUser
            ? '0 2px 8px rgba(48, 80, 255, 0.15)'
            : '0 1px 4px rgba(0,0,0,0.06)',
          border: isUser ? 'none' : '1px solid #E8ECF1',
          minWidth: 60,
        }}>
          {/* AI 名称标签（只有 AI 显示，用户气泡本身就是蓝色所以不需要） */}
          {!isUser && (
            <Text style={{
              fontSize: 11,
              fontWeight: 600,
              color: '#059669',
              display: 'block',
              marginBottom: 4,
            }}>
              AI 助手
            </Text>
          )}

          {/* 内容 */}
          <div style={{
            lineHeight: 1.7,
            fontSize: 14,
            color: isUser ? '#FFFFFF' : '#1E293B',
            wordBreak: 'break-word',
          }}>
            {isUser ? (
              <Text style={{ color: '#FFFFFF', whiteSpace: 'pre-wrap' }}>{message.content}</Text>
            ) : (
              <>
                <ReactMarkdown components={markdownComponents}>
                  {message.content || (isStreaming ? '' : '...')}
                </ReactMarkdown>
                {isStreaming && (
                  <span className="streaming-cursor" />
                )}
              </>
            )}
          </div>

          {/* 来源引用（仅 AI） */}
          {!isUser && message.sources && message.sources.length > 0 && (
            <SourceCard sources={message.sources} />
          )}

          {/* 操作按钮 + 时间（仅 AI） */}
          {!isUser && !isStreaming && message.content && (
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginTop: 8,
              paddingTop: 6,
              borderTop: '1px solid #F1F5F9',
            }}>
              <Space size={2}>
                <Tooltip title="复制回答">
                  <Button
                    type="text"
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={handleCopy}
                    style={{ color: '#94A3B8', width: 26, height: 26 }}
                  />
                </Tooltip>
                <Tooltip title="有帮助">
                  <Button
                    type="text"
                    size="small"
                    icon={<LikeOutlined />}
                    onClick={() => handleFeedback(1)}
                    style={{ color: feedback === 1 ? '#3050FF' : '#94A3B8', width: 26, height: 26 }}
                  />
                </Tooltip>
                <Tooltip title="没帮助">
                  <Button
                    type="text"
                    size="small"
                    icon={<DislikeOutlined />}
                    onClick={() => handleFeedback(-1)}
                    style={{ color: feedback === -1 ? '#EF4444' : '#94A3B8', width: 26, height: 26 }}
                  />
                </Tooltip>
              </Space>
              {timeLabel && (
                <Text style={{ fontSize: 11, color: '#CBD5E1' }}>{timeLabel}</Text>
              )}
            </div>
          )}

          {/* 用户时间 */}
          {isUser && timeLabel && (
            <div style={{ textAlign: 'right', marginTop: 4 }}>
              <Text style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>{timeLabel}</Text>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
