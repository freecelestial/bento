import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../lib/api';

interface MenuItem { id: string; name: string; price: number; description?: string; imageUrl?: string; }
interface Restaurant { id: string; name: string; menuItems: MenuItem[]; }

type Cart = Record<string, number>; // menuItemId → quantity

export default function OrderPage() {
  const qc = useQueryClient();
  const [mealType, setMealType] = useState<'LUNCH' | 'DINNER'>('LUNCH');
  const [cart, setCart] = useState<Cart>({});
  const [successMsg, setSuccessMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const { data: restaurants = [], isLoading } = useQuery<Restaurant[]>({
    queryKey: ['today-menu', mealType],
    queryFn: () => api.get(`/daily-menus/today/${mealType}`).then((r) => r.data),
  });

  const { data: myOrder } = useQuery({
    queryKey: ['my-order', mealType],
    queryFn: () => api.get(`/orders/today/${mealType}`).then((r) => r.data),
  });

  const submit = useMutation({
    mutationFn: () => {
      const items = Object.entries(cart)
        .filter(([, q]) => q > 0)
        .map(([menuItemId, quantity]) => ({ menuItemId, quantity }));
      return api.post('/orders', { mealType, items });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-order', mealType] });
      setCart({});
      setSuccessMsg('訂單已送出！');
      setErrMsg('');
      setTimeout(() => setSuccessMsg(''), 3000);
    },
    onError: (e: any) => {
      setErrMsg(e.response?.data?.message ?? '下單失敗');
      setSuccessMsg('');
    },
  });

  const cancel = useMutation({
    mutationFn: (orderId: string) => api.delete(`/orders/${orderId}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-order', mealType] });
      setCart({});
    },
    onError: (e: any) => alert(e.response?.data?.message ?? '取消失敗'),
  });

  const set = (id: string, delta: number) => {
    setCart((prev) => {
      const next = Math.max(0, (prev[id] ?? 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const cartTotal = Object.entries(cart).reduce((acc, [id, q]) => {
    const item = restaurants.flatMap((r) => r.menuItems).find((m) => m.id === id);
    return acc + (item?.price ?? 0) * q;
  }, 0);

  const cartCount = Object.values(cart).reduce((a, b) => a + b, 0);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 22 }}>今日訂餐</h2>
        {(['LUNCH', 'DINNER'] as const).map((m) => (
          <button
            key={m}
            onClick={() => { setMealType(m); setCart({}); }}
            style={{
              padding: '6px 16px', borderRadius: 20, cursor: 'pointer', fontSize: 14,
              border: mealType === m ? '2px solid #e94560' : '1px solid #ddd',
              background: mealType === m ? '#fff0f2' : '#fff',
              color: mealType === m ? '#e94560' : '#555',
            }}
          >
            {m === 'LUNCH' ? '☀️ 午餐' : '🌙 晚餐'}
          </button>
        ))}
      </div>

      {myOrder && (
        <div style={{ background: '#f0fdf4', border: '1px solid #86efac', borderRadius: 10, padding: '1rem 1.5rem', marginBottom: 16 }}>
          <div style={{ fontWeight: 600, marginBottom: 6, color: '#16a34a' }}>✅ 已有訂單</div>
          {myOrder.orderItems?.map((item: any) => (
            <div key={item.id} style={{ fontSize: 14 }}>
              {item.menuItem.name} × {item.quantity}
            </div>
          ))}
          <button onClick={() => { if (confirm('確定取消訂單？')) cancel.mutate(myOrder.id); }} style={{ marginTop: 10, padding: '5px 14px', background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 13 }}>
            取消訂單
          </button>
        </div>
      )}

      {isLoading ? (
        <div>載入中...</div>
      ) : restaurants.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: 10, padding: '2rem', textAlign: 'center', color: '#888' }}>
          今日尚未設定可訂餐廳
        </div>
      ) : (
        <>
          {restaurants.map((r) => (
            <div key={r.id} style={{ background: '#fff', borderRadius: 10, padding: '1.5rem', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,.08)' }}>
              <h3 style={{ margin: '0 0 14px', color: '#e94560' }}>🏪 {r.name}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                {r.menuItems.map((item) => (
                  <div key={item.id} style={{ border: '1px solid #eee', borderRadius: 8, padding: '1rem' }}>
                    <ItemImage imageUrl={item.imageUrl} name={item.name} />
                    <div style={{ fontWeight: 600, marginBottom: 2 }}>{item.name}</div>
                    {item.description && <div style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>{item.description}</div>}
                    <div style={{ color: '#e94560', fontWeight: 600, marginBottom: 10 }}>NT$ {item.price}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <button onClick={() => set(item.id, -1)} style={counterBtn}>−</button>
                      <span style={{ minWidth: 20, textAlign: 'center', fontWeight: 600 }}>
                        {cart[item.id] ?? 0}
                      </span>
                      <button onClick={() => set(item.id, 1)} style={counterBtn}>＋</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div style={{ position: 'sticky', bottom: 20, background: '#1a1a2e', borderRadius: 12, padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ color: '#fff' }}>
              <span style={{ fontSize: 13, color: '#aaa' }}>{cartCount} 件 ／ </span>
              <span style={{ fontWeight: 700, fontSize: 16 }}>NT$ {cartTotal}</span>
            </div>
            <button
              onClick={() => submit.mutate()}
              disabled={cartCount === 0 || submit.isPending}
              style={{ padding: '10px 28px', background: cartCount > 0 ? '#e94560' : '#555', color: '#fff', border: 'none', borderRadius: 8, fontWeight: 600, fontSize: 15, cursor: cartCount > 0 ? 'pointer' : 'not-allowed' }}
            >
              {submit.isPending ? '送出中...' : '送出訂單'}
            </button>
          </div>

          {successMsg && <div style={{ position: 'fixed', top: 20, right: 20, background: '#16a34a', color: '#fff', padding: '12px 20px', borderRadius: 8, fontWeight: 600 }}>{successMsg}</div>}
          {errMsg && <div style={{ marginTop: 10, color: 'red', fontSize: 14 }}>{errMsg}</div>}
        </>
      )}
    </div>
  );
}

function ItemImage({ imageUrl, name }: { imageUrl?: string; name: string }) {
  const [errored, setErrored] = React.useState(false);

  if (imageUrl && !errored) {
    return (
      <img
        src={imageUrl}
        alt={name}
        style={{ width: '100%', height: 100, objectFit: 'cover', borderRadius: 6, marginBottom: 8 }}
        onError={() => setErrored(true)}
      />
    );
  }

  return (
    <div style={{ width: '100%', height: 100, borderRadius: 6, marginBottom: 8, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
      🍱
    </div>
  );
}

const counterBtn: React.CSSProperties = {
  width: 28, height: 28, borderRadius: '50%', border: '1px solid #ddd',
  background: '#f5f5f5', cursor: 'pointer', fontSize: 16, lineHeight: 1,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
};
