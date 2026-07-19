/** 聊天输入框 */
import { useState } from 'react';
import { Input, Button } from 'antd';
import { SendOutlined } from '@ant-design/icons';

const { TextArea } = Input;

interface ChatInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, disabled, placeholder }: ChatInputProps) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);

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

  return (
    <div style={{
      padding: '12px 24px 24px',
      borderTop: focused ? 'none' : '1px solid #f0f0f0',
    }}>
      <div style={{
        display: 'flex',
        gap: 8,
        alignItems: 'flex-end',
        border: focused ? '2px solid #1677ff' : '1px solid #d9d9d9',
        borderRadius: 12,
        padding: '8px 12px',
        background: '#fff',
        transition: 'all 0.2s',
        boxShadow: focused ? '0 0 0 3px rgba(22,119,255,0.1)' : 'none',
      }}>
        <TextArea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder={placeholder || '输入您的问题，Enter 发送，Shift+Enter 换行...'}
          autoSize={{ minRows: 1, maxRows: 6 }}
          variant="borderless"
          disabled={disabled}
          style={{ fontSize: 14, resize: 'none' }}
        />
        <Button
          type="primary"
          icon={<SendOutlined />}
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          style={{ flexShrink: 0 }}
        />
      </div>
    </div>
  );
}
