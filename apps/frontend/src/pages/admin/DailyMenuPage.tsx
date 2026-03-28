import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

interface Restaurant { id: string; name: string; isActive: boolean; }

const today = new Date().toISOString().split('T')[0];

export default function DailyMenuPage() {
  const qc = useQueryClient();
  const [date, setDate] = useState(today);
  const [lunchIds, setLunchIds] = useState<string[]>([]);
  const [dinnerIds, setDinnerIds] = useState<string[]>([]);

  const { data: restaurants = [] } = useQuery<Restaurant[]>({
    queryKey: ['restaurants'],
    queryFn: () => api.get('/restaurants').then((r) => r.data.filter((r: Restaurant) => r.isActive)),
  });

  const { data: menu } = useQuery({
    queryKey: ['daily-menus', date],
    queryFn: () => api.get(`/daily-menus?date=${date}`).then((r) => r.data),
    enabled: !!date,
  });

  const save = useMutation({
    mutationFn: ({ mealType, ids }: { mealType: string; ids: string[] }) =>
      api.post('/daily-menus', { date, mealType, restaurantIds: ids }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['daily-menus', date] }),
    onError: (e: any) => alert(e.response?.data?.message ?? '儲存失敗'),
  });

  const toggle = (id: string, ids: string[], setIds: (v: string[]) => void) => {
    if (ids.includes(id)) {
      setIds(ids.filter((x) => x !== id));
    } else if (ids.length < 3) {
      setIds([...ids, id]);
    } else {
      alert('最多選擇 3 家餐廳');
    }
  };

  return (
    <div>
      <h2 style={h2}>每日排班</h2>

      <div style={card}>
        <label style={{ fontSize: 14, fontWeight: 500 }}>選擇日期：</label>
        <input
          type="date" value={date}
          onChange={(e) => setDate(e.target.value)}
          style={{ ...input, marginLeft: 10 }}
        />
      </div>

      {(['LUNCH', 'DINNER'] as const).map((mealType) => {
        const ids = mealType === 'LUNCH' ? lunchIds : dinnerIds;
        const setIds = mealType === 'LUNCH' ? setLunchIds : setDinnerIds;
        const label = mealType === 'LUNCH' ? '午餐（08:00–10:30）' : '晚餐（13:00–16:30）';
        const existing: Restaurant[] = menu?.[mealType] ?? [];

        return (
          <div key={mealType} style={card}>
            <h3 style={h3}>{label}</h3>

            {existing.length > 0 && (
              <div style={{ marginBottom: 12 }}>
                <span style={{ fontSize: 13, color: '#888' }}>目前設定：</span>
                {existing.map((r) => (
                  <span key={r.id} style={tag}>{r.name}</span>
                ))}
              </div>
            )}

            <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>
              選擇餐廳（最多 3 家，已選 {ids.length}）：
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {restaurants.map((r) => (
                <button
                  key={r.id}
                  onClick={() => toggle(r.id, ids, setIds)}
                  style={{
                    padding: '6px 14px', borderRadius: 20, fontSize: 13, cursor: 'pointer',
                    border: ids.includes(r.id) ? '2px solid #e94560' : '1px solid #ddd',
                    background: ids.includes(r.id) ? '#fff0f2' : '#fff',
                    color: ids.includes(r.id) ? '#e94560' : '#333',
                  }}
                >
                  {r.name}
                </button>
              ))}
            </div>
            <button
              onClick={() => save.mutate({ mealType, ids })}
              style={btn}
              disabled={ids.length === 0}
            >
              儲存 {label.split('（')[0]}排班
            </button>
          </div>
        );
      })}
    </div>
  );
}

const h2: React.CSSProperties = { margin: '0 0 20px', fontSize: 22 };
const h3: React.CSSProperties = { margin: '0 0 12px', fontSize: 16 };
const card: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: '1.5rem', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,.08)' };
const input: React.CSSProperties = { padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14 };
const btn: React.CSSProperties = { padding: '8px 20px', borderRadius: 6, border: 'none', background: '#e94560', color: '#fff', cursor: 'pointer', fontSize: 14 };
const tag: React.CSSProperties = { display: 'inline-block', margin: '0 6px 0 0', padding: '2px 10px', background: '#f0f0f0', borderRadius: 12, fontSize: 13 };
