import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import DailyMenuPage from './pages/admin/DailyMenuPage';
import MenuPage from './pages/admin/MenuPage';
import OrderSummaryPage from './pages/admin/OrderSummaryPage';
import RestaurantsPage from './pages/admin/RestaurantsPage';
import UsersPage from './pages/admin/UsersPage';
import HistoryPage from './pages/HistoryPage';
import LoginPage from './pages/LoginPage';
import OrderPage from './pages/OrderPage';

const qc = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={qc}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<Layout />}>
              <Route element={<ProtectedRoute role="ADMIN" />}>
                <Route path="/admin/daily-menu" element={<DailyMenuPage />} />
                <Route path="/admin/orders" element={<OrderSummaryPage />} />
                <Route path="/admin/users" element={<UsersPage />} />
                <Route path="/admin/restaurants" element={<RestaurantsPage />} />
                <Route path="/admin/restaurants/:restaurantId/menu" element={<MenuPage />} />
              </Route>

              <Route path="/orders/new" element={<OrderPage />} />
              <Route path="/orders/history" element={<HistoryPage />} />
              <Route path="/" element={<Navigate to="/orders/new" replace />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
