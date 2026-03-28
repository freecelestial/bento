import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export default function Layout() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ display: 'flex', height: '100vh', fontFamily: 'system-ui, sans-serif', overflow: 'hidden' }}>
      <nav style={{
        width: 220, background: '#1a1a2e', color: '#fff',
        padding: '1.5rem 1rem', display: 'flex', flexDirection: 'column', gap: 8,
      }}>
        <div style={{ fontWeight: 700, fontSize: 18, marginBottom: 16, color: '#e94560' }}>
          🍱 便當訂餐
        </div>

        {user?.role === 'ADMIN' && (
          <>
            <div style={{ fontSize: 11, color: '#888', marginTop: 8, marginBottom: 4 }}>管理者</div>
            <NavLink to="/admin/daily-menu">每日排班</NavLink>
            <NavLink to="/admin/orders">訂單統計</NavLink>
            <NavLink to="/admin/users">使用者管理</NavLink>
            <NavLink to="/admin/restaurants">餐廳管理</NavLink>
          </>
        )}

        <div style={{ fontSize: 11, color: '#888', marginTop: 8, marginBottom: 4 }}>員工</div>
        <NavLink to="/orders/new">今日訂餐</NavLink>
        <NavLink to="/orders/history">歷史訂單</NavLink>

        <div style={{ flex: 1 }} />
        <div style={{ fontSize: 13, color: '#aaa', marginBottom: 4 }}>{user?.name}</div>
        <button
          onClick={handleLogout}
          style={{
            background: 'transparent', border: '1px solid #555',
            color: '#aaa', padding: '6px 12px', borderRadius: 6,
            cursor: 'pointer', fontSize: 13,
          }}
        >
          登出
        </button>
      </nav>

      <main style={{ flex: 1, padding: '2rem', background: '#f5f5f5', overflowY: 'auto' }}>
        <Outlet />
      </main>
    </div>
  );
}

function NavLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      style={{
        color: '#ccc', textDecoration: 'none', padding: '6px 10px',
        borderRadius: 6, fontSize: 14,
        display: 'block',
      }}
    >
      {children}
    </Link>
  );
}
