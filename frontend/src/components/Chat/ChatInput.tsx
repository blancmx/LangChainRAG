/** 聊天输入框 — 蓝白主题 */
import { useState, useRef, useEffect } from 'react';
import { Input, Button } from 'antd';
import { SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

const BLUE = '#3050FF';

export default function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动聚焦（对话切换时）
  useEffect(() => {
    if (!disabled) {
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  }, [disabled]);

  const handleSend = () => {
    const text = value.trim();
    if (!text || disabled) return;
    onSend(text);
    setValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // 点击容器 → 聚焦 TextArea
  const handleContainerClick = () => {
    if (!disabled) {
      textareaRef.current?.focus();
    }
  };

  return (
    <div style={{
      padding: '16px 24px 24px',
      background: 'var(--content-bg, #FFFFFF)',
      borderTop: '1px solid var(--msg-border, #F1F5F9)',
    }}>
      <div
        onClick={handleContainerClick}
        style={{
          display: 'flex',
          gap: 10,
          alignItems: 'flex-end',
          border: focused ? `2px solid ${BLUE}` : '1px solid #E2E8F0',
          borderRadius: 14,
          padding: '10px 14px',
          background: disabled ? '#F1F5F9' : '#F8FAFC',
          transition: 'all 0.2s',
          boxShadow: focused
            ? `0 0 0 4px rgba(48, 80, 255, 0.08)`
            : '0 1px 2px rgba(0,0,0,0.02)',
          cursor: disabled ? 'not-allowed' : 'text',
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <TextArea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={disabled ? 'AI 正在回答中...' : (placeholder || '输入您的问题，Enter 发送，Shift+Enter 换行...')}
          autoSize={{ minRows: 1, maxRows: 6 }}
          disabled={disabled}
          style={{
            fontSize: 14,
            resize: 'none',
            color: disabled ? '#94A3B8' : '#0F172A',
            background: 'transparent',
          }}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          style={{
            flexShrink: 0,
            width: 38,
            height: 38,
            borderRadius: 10,
            background: !value.trim() ? '#E2E8F0' : `linear-gradient(135deg, ${BLUE}, #4B6BFF)`,
            border: 'none',
            boxShadow: value.trim() ? `0 2px 8px rgba(48, 80, 255, 0.3)` : 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        />
      </div>
    </div>
  );
}
