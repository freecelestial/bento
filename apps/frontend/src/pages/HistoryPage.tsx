import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';
import { useState } from 'react';

interface OrderItem { menuItem: { name: string; price: number }; quantity: number; }
interface Order {
  id: string; date: string; mealType: string; status: string;
  user?: { name: string; email: string };
  orderItems: OrderItem[];
}

export default function HistoryPage() {
  const { user } = useAuthStore();
  const [page, setPage] = useState(1);

  const { data } = useQuery<{ data: Order[]; total: number; page: number; limit: number }>({
    queryKey: ['order-history', page],
    queryFn: () => api.get(`/orders/history?page=${page}&limit=20`).then((r) => r.data),
  });

  const orders = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / 20);

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', fontSize: 22 }}>歷史訂單</h2>

      {orders.length === 0 ? (
        <div style={card}>尚無歷史訂單</div>
      ) : (
        orders.map((order) => (
          <div key={order.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
              <div>
                <span style={{ fontWeight: 600, marginRight: 10 }}>
                  {new Date(order.date).toLocaleDateString('zh-TW')}
                </span>
                <span style={{ fontSize: 13, color: '#888', marginRight: 10 }}>
                  {order.mealType === 'LUNCH' ? '☀️ 午餐' : '🌙 晚餐'}
                </span>
                {user?.role === 'ADMIN' && order.user && (
                  <span style={{ fontSize: 13, color: '#666' }}>
                    {order.user.name}（{order.user.email}）
                  </span>
                )}
              </div>
              <span style={{
                padding: '2px 10px', borderRadius: 12, fontSize: 12, fontWeight: 600,
                background: order.status === 'PENDING' ? '#dcfce7' : '#fee2e2',
                color: order.status === 'PENDING' ? '#16a34a' : '#ef4444',
              }}>
                {order.status === 'PENDING' ? '已訂' : '已取消'}
              </span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {order.orderItems.map((item, i) => (
                <div key={i} style={{ background: '#f5f5f5', borderRadius: 8, padding: '6px 12px', fontSize: 13 }}>
                  {item.menuItem.name}
                  <span style={{ color: '#888', marginLeft: 6 }}>×{item.quantity}</span>
                  <span style={{ color: '#e94560', marginLeft: 6 }}>NT${item.menuItem.price * item.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        ))
      )}

      {totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 16 }}>
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={pgBtn}>上一頁</button>
          <span style={{ padding: '8px 14px', fontSize: 14 }}>{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={pgBtn}>下一頁</button>
        </div>
      )}
    </div>
  );
}

const card: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: '1.5rem', marginBottom: 12, boxShadow: '0 1px 4px rgba(0,0,0,.08)' };
const pgBtn: React.CSSProperties = { padding: '8px 16px', borderRadius: 6, border: '1px solid #ddd', background: '#fff', cursor: 'pointer', fontSize: 14 };
