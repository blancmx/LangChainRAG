/** Axios 客户端 + JWT 拦截器 — 静默处理过期 token */
import axios from 'axios';

const client = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

// 请求拦截器：添加 JWT
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 响应拦截器：静默处理 401（只在非首页重定向，不打印控制台报错）
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem('token');
      if (token) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      if (window.location.pathname !== '/' && window.location.pathname !== '') {
        window.location.href = '/';
      }
      // 返回一个干净的拒绝，不触发全局空指针
      return Promise.reject(error);
    }
    return Promise.reject(error);
  }
);

export default client;
