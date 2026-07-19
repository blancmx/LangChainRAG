/** 聊天 API */
import client from './client';
import type { ConversationPage, ConversationItem, MessagePage } from '../types';

export async function getConversations(page = 1, pageSize = 20): Promise<ConversationPage> {
  const res = await client.get('/conversations', { params: { page, page_size: pageSize } });
  return res.data;
}

export async function createConversation(title?: string): Promise<ConversationItem> {
  const res = await client.post('/conversations', title ? { title } : {});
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

export async function sendMessage(convId: number, content: string): Promise<Response> {
  const token = localStorage.getItem('token');
  return fetch(`/api/conversations/${convId}/messages`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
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
