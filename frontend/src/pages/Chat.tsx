/** 主问答页面 */
import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { App } from 'antd';
import MainLayout from '../components/Layout/MainLayout';
import MessageList from '../components/Chat/MessageList';
import ChatInput from '../components/Chat/ChatInput';
import { useChat } from '../hooks/useChat';
import * as chatApi from '../api/chat';

export default function Chat() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { messages, loading, streaming, loadMessages, sendMessage, clearMessages } = useChat();
  const initialized = useRef(false);
  const skipNextLoad = useRef(false);
  const { message } = App.useApp();

  // 根据路由 id 加载会话
  useEffect(() => {
    if (id) {
      if (skipNextLoad.current) {
        // 刚自动创建的会话，跳过加载（sendMessage 已处理本地状态）
        skipNextLoad.current = false;
        initialized.current = true;
        return;
      }
      initialized.current = true;
      loadMessages(Number(id));
    } else {
      clearMessages();
      initialized.current = false;
    }
  }, [id, loadMessages, clearMessages]);

  const handleSend = async (content: string) => {
    let convId = Number(id);

    // 如果还没有会话，先创建
    if (!id) {
      try {
        const conv = await chatApi.createConversation();
        convId = conv.id;
        skipNextLoad.current = true;
        navigate(`/chat/${conv.id}`, { replace: true });
        initialized.current = true;
        // 通知侧栏刷新会话列表
        window.dispatchEvent(new CustomEvent('conversation-created'));
      } catch {
        message.error('创建会话失败');
        return;
      }
    }

    await sendMessage(convId, content);
  };

  return (
    <MainLayout>
      <MessageList messages={messages} loading={loading} streaming={streaming} onSend={handleSend} />
      <ChatInput onSend={handleSend} disabled={streaming} />
    </MainLayout>
  );
}
