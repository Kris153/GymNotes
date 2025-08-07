import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const api = axios.create({
  baseURL: 'http://localhost:8080',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true
});

interface JwtPayload {
  exp: number;
}

function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwtDecode<JwtPayload>(token);
    const now = Math.floor(Date.now() / 1000);
    return decoded.exp < now;
  } catch {
    return true;
  }
}

api.interceptors.request.use(async (config) => {
  let token = localStorage.getItem('accessToken') || '';
  if(token && isTokenExpired(token)) {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      const res = await axios.post('http://localhost:8080/refresh', {}, {
        params: { refreshToken }
      });
      token = res.data.token.access_token;
    } catch(err) {
      localStorage.clear();
    }
  }

  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

export default api;
