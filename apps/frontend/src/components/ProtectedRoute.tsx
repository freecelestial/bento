import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

interface Props {
  role?: 'ADMIN' | 'USER';
}

export default function ProtectedRoute({ role }: Props) {
  const { token, user } = useAuthStore();

  if (!token || !user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to="/" replace />;

  return <Outlet />;
}
