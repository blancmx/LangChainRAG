/** 系统信息 & 用户统计 API */
import client from './client';

export interface SystemInfo {
  version: string;
  llm_provider: string;
  llm_model: string;
  embedding_provider: string;
  embedding_model: string;
  total_documents: number;
  total_users: number;
  server_uptime_seconds: number;
}

export interface UserStats {
  total_conversations: number;
  total_messages: number;
  user_messages: number;
  assistant_messages: number;
  last_active_at: string | null;
  account_created_at: string | null;
}

export async function getSystemInfo(): Promise<SystemInfo> {
  const res = await client.get('/system/info');
  return res.data;
}

export async function getUserStats(): Promise<UserStats> {
  const res = await client.get('/system/stats');
  return res.data;
}
