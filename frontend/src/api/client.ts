/** Axios 客户端 + JWT 拦截器 */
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

// 响应拦截器：静默处理 401（不打印到控制台）
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = localStorage.getItem('token');
      if (token) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
      // 返回一个空 resolve，避免浏览器 console 打印 uncaught error
      return Promise.resolve({ data: null });
    }
    return Promise.reject(error);
  }
);

export default client;
