/** 聊天 API */
import client from './client';
import type { ConversationPage, ConversationItem, MessagePage } from '../types';

export async function getConversations(page = 1, pageSize = 20): Promise<ConversationPage> {
  const res = await client.get('/conversations', { params: { page, page_size: pageSize } });
  return res.data;
}

export async function createConversation(title?: string, notes?: string): Promise<ConversationItem> {
  const body: Record<string, string> = {};
  if (title) body.title = title;
  if (notes) body.notes = notes;
  const res = await client.post('/conversations', Object.keys(body).length ? body : {});
  return res.data;
}

export async function deleteConversation(id: number): Promise<void> {
  await client.delete(`/conversations/${id}`);
}

export async function updateConversation(id: number, title: string): Promise<ConversationItem> {
  const res = await client.put(`/conversations/${id}`, { title });
  return res.data;
}

export async function getMessages(convId: number, page = 1, pageSize = 200): Promise<MessagePage> {
  const res = await client.get(`/conversations/${convId}/messages`, {
    params: { page, page_size: pageSize },
  });
  return res.data;
}

/** SSE 流式问答—使用 fetch 以获取原生 ReadableStream，但 URL/Token 保持与 Axios client 一致 */
export async function sendMessage(convId: number, content: string): Promise<Response> {
  const token = localStorage.getItem('token');
  return fetch(`${client.defaults.baseURL}/conversations/${convId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ content }),
  });
}

export async function sendFeedback(msgId: number, feedback: number): Promise<void> {
  await client.post(`/messages/${msgId}/feedback`, { feedback });
}

export async function searchConversations(q: string): Promise<{ items: ConversationItem[] }> {
  const res = await client.get('/conversations/search', { params: { q } });
  return res.data;
}
