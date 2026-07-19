/** 聊天 Hook - 管理消息列表和 SSE 流式通信 */
import { useState, useCallback } from 'react';
import { message } from 'antd';
import type { MessageItem, SSEEvent } from '../types';
import * as chatApi from '../api/chat';

interface UseChatReturn {
  messages: MessageItem[];
  loading: boolean;
  streaming: boolean;
  loadMessages: (convId: number) => Promise<void>;
  sendMessage: (convId: number, content: string) => Promise<void>;
  clearMessages: () => void;
}

export function useChat(): UseChatReturn {
  const [messages, setMessages] = useState<MessageItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);

  const loadMessages = useCallback(async (convId: number) => {
    setLoading(true);
    try {
      const res = await chatApi.getMessages(convId);
      setMessages(res.items);
    } catch (e) {
      console.warn('加载消息失败', e);
    } finally {
      setLoading(false);
    }
  }, []);

  const sendMessage = useCallback(async (convId: number, content: string) => {
    if (streaming) return;
    setStreaming(true);

    // 添加用户消息到列表
    const userMsg: MessageItem = {
      id: Date.now(), // 临时 id
      conversation_id: convId,
      role: 'user',
      content,
      sources: null,
      feedback: 0,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);

    // 添加空的 AI 消息占位
    const aiMsg: MessageItem = {
      id: Date.now() + 1,
      conversation_id: convId,
      role: 'assistant',
      content: '',
      sources: null,
      feedback: 0,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, aiMsg]);

    try {
      const response = await chatApi.sendMessage(convId, content);
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      if (!reader) throw new Error('No reader');

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          try {
            const data: SSEEvent = JSON.parse(line.slice(6));
            if (data.type === 'token' && data.content) {
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === 'assistant') {
                  updated[updated.length - 1] = { ...last, content: last.content + data.content };
                }
                return updated;
              });
            } else if (data.type === 'sources' && data.sources) {
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === 'assistant') {
                  updated[updated.length - 1] = { ...last, sources: data.sources };
                }
                return updated;
              });
            } else if (data.type === 'error') {
              message.error(data.message || '回答过程出现错误');
            }
          } catch {
            // ignore parse errors
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        // Update the last message to show error
        setMessages((prev) => {
          const updated = [...prev];
          const last = updated[updated.length - 1];
          if (last && last.role === 'assistant') {
            updated[updated.length - 1] = {
              ...last,
              content: '抱歉，回答时出现错误，请重试。',
            };
          }
          return updated;
        });
      }
    } finally {
      setStreaming(false);
    }
  }, [streaming]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, loading, streaming, loadMessages, sendMessage, clearMessages };
}
