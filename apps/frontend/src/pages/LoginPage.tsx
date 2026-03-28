import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', { email, password });
      const { data: user } = await api.get('/auth/me', {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      setAuth(data.token, user);
      navigate(user.role === 'ADMIN' ? '/admin/daily-menu' : '/orders/new');
    } catch {
      setError('帳號或密碼錯誤');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: '#1a1a2e',
    }}>
      <div style={{
        background: '#fff', borderRadius: 12, padding: '2.5rem',
        width: 360, boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
      }}>
        <h1 style={{ margin: '0 0 8px', fontSize: 24, color: '#1a1a2e' }}>🍱 便當訂餐系統</h1>
        <p style={{ color: '#888', margin: '0 0 24px', fontSize: 14 }}>請登入以繼續</p>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <input
            type="email" placeholder="Email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={inputStyle}
          />
          <input
            type="password" placeholder="密碼" value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={inputStyle}
          />
          {error && <p style={{ color: '#e94560', fontSize: 13, margin: 0 }}>{error}</p>}
          <button type="submit" disabled={loading} style={btnStyle}>
            {loading ? '登入中...' : '登入'}
          </button>
        </form>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: '10px 14px', borderRadius: 8, border: '1px solid #ddd',
  fontSize: 14, outline: 'none',
};

const btnStyle: React.CSSProperties = {
  padding: '11px', borderRadius: 8, border: 'none',
  background: '#e94560', color: '#fff', fontSize: 15,
  fontWeight: 600, cursor: 'pointer',
};
