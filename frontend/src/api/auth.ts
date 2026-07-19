/** 认证 API */
import client from './client';
import type { UserInfo } from '../types';

export interface TokenResponse {
  access_token: string;
  token_type: string;
}

export async function login(username: string, password: string): Promise<TokenResponse> {
  const res = await client.post('/auth/login', { username, password });
  return res.data;
}

export async function register(username: string, password: string): Promise<TokenResponse> {
  const res = await client.post('/auth/register', { username, password });
  return res.data;
}

export async function changePassword(oldPassword: string, newPassword: string): Promise<void> {
  await client.post('/auth/change-password', {
    old_password: oldPassword,
    new_password: newPassword,
  });
}

export async function getMe(): Promise<UserInfo> {
  const res = await client.get('/user/me');
  return res.data;
}

export async function refreshToken(): Promise<TokenResponse> {
  const res = await client.post('/auth/refresh');
  return res.data;
}

export async function updateProfile(data: {
  nickname?: string;
  avatar_url?: string;
  bio?: string;
}): Promise<UserInfo> {
  const res = await client.put('/user/profile', data);
  return res.data;
}
