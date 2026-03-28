import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../lib/api';

const today = new Date().toISOString().split('T')[0];

interface SummaryItem {
  menuItem: { name: string; price: number };
  totalQuantity: number;
}
interface SummaryGroup {
  restaurant: { name: string };
  items: SummaryItem[];
}

export default function OrderSummaryPage() {
  const [date, setDate] = useState(today);
  const [mealType, setMealType] = useState<'LUNCH' | 'DINNER'>('LUNCH');

  const { data: summary = [], isLoading } = useQuery<SummaryGroup[]>({
    queryKey: ['order-summary', date, mealType],
    queryFn: () =>
      api.get(`/orders/summary?date=${date}&mealType=${mealType}`).then((r) => r.data),
    enabled: !!date,
  });

  const total = summary.reduce(
    (acc, g) => acc + g.items.reduce((s, i) => s + i.menuItem.price * i.totalQuantity, 0),
    0,
  );

  return (
    <div>
      <h2 style={h2}>訂單統計</h2>

      <div style={card}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} style={input} />
          <div style={{ display: 'flex', gap: 8 }}>
            {(['LUNCH', 'DINNER'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMealType(m)}
                style={{
                  padding: '8px 20px', borderRadius: 6, cursor: 'pointer', fontSize: 14,
                  border: mealType === m ? '2px solid #e94560' : '1px solid #ddd',
                  background: mealType === m ? '#fff0f2' : '#fff',
                  color: mealType === m ? '#e94560' : '#333',
                  fontWeight: mealType === m ? 600 : 400,
                }}
              >
                {m === 'LUNCH' ? '午餐' : '晚餐'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {isLoading ? (
        <div style={card}>載入中...</div>
      ) : summary.length === 0 ? (
        <div style={card}>目前無訂單</div>
      ) : (
        <>
          {summary.map((group, i) => (
            <div key={i} style={card}>
              <h3 style={{ margin: '0 0 12px', fontSize: 17, color: '#e94560' }}>
                🏪 {group.restaurant.name}
              </h3>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#f5f5f5' }}>
                    <th style={th}>餐點名稱</th>
                    <th style={th}>單價</th>
                    <th style={th}>總份數</th>
                    <th style={th}>小計</th>
                  </tr>
                </thead>
                <tbody>
                  {group.items.map((item, j) => (
                    <tr key={j} style={{ borderBottom: '1px solid #eee' }}>
                      <td style={td}>{item.menuItem.name}</td>
                      <td style={td}>NT$ {item.menuItem.price}</td>
                      <td style={{ ...td, fontWeight: 600, color: '#e94560' }}>{item.totalQuantity} 份</td>
                      <td style={td}>NT$ {item.menuItem.price * item.totalQuantity}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
          <div style={{ ...card, background: '#1a1a2e', color: '#fff' }}>
            <div style={{ fontSize: 16, fontWeight: 600 }}>
              合計：NT$ {total}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const h2: React.CSSProperties = { margin: '0 0 20px', fontSize: 22 };
const card: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: '1.5rem', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,.08)' };
const input: React.CSSProperties = { padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14 };
const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontSize: 13 };
const td: React.CSSProperties = { padding: '10px 12px', fontSize: 14 };
