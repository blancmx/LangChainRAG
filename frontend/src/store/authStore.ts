/** 认证状态管理 */
import { create } from 'zustand';
import type { UserInfo } from '../types';
import * as authApi from '../api/auth';

interface AuthState {
  token: string | null;
  user: UserInfo | null;
  loading: boolean;
  setAuth: (token: string, user: UserInfo) => void;
  logout: () => void;
  initFromStorage: () => Promise<void>;
}

/** 本地解码 JWT 并检查是否过期（避免无效请求产生 401） */
function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    // exp 是 Unix 秒级时间戳
    return payload.exp * 1000 < Date.now();
  } catch {
    return true; // 解析失败视为过期
  }
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  loading: false,

  setAuth: (token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ token: null, user: null });
  },

  initFromStorage: async () => {
    const token = localStorage.getItem('token');
    if (!token) return;
    // 先本地检查过期，过期直接清理，不走 API
    if (isTokenExpired(token)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ token: null, user: null });
      return;
    }
    try {
      set({ loading: true });
      const user = await authApi.getMe();
      set({ user, token, loading: false });
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ token: null, user: null, loading: false });
    }
  },
}));
