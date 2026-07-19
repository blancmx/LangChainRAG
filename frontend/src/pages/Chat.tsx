/** 主问答页面 */
import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { message } from 'antd';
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

  // 根据路由 id 加载会话
  useEffect(() => {
    if (id) {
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
        navigate(`/chat/${conv.id}`, { replace: true });
        initialized.current = true;
      } catch {
        message.error('创建会话失败');
        return;
      }
    }

    await sendMessage(convId, content);
  };

  return (
    <MainLayout>
      <MessageList messages={messages} loading={loading} streaming={streaming} />
      <ChatInput onSend={handleSend} disabled={streaming} />
    </MainLayout>
  );
}
