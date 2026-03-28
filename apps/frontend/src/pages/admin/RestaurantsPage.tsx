import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../../lib/api';

interface Restaurant {
  id: string; name: string; phone?: string; address?: string; isActive: boolean;
}

export default function RestaurantsPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', phone: '', address: '' });
  const [err, setErr] = useState('');
  const [toggleErr, setToggleErr] = useState('');
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: '', phone: '', address: '' });
  const [editErr, setEditErr] = useState('');

  const { data: restaurants = [] } = useQuery<Restaurant[]>({
    queryKey: ['restaurants'],
    queryFn: () => api.get('/restaurants').then((r) => r.data),
  });

  const create = useMutation({
    mutationFn: (body: typeof form) => api.post('/restaurants', body),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['restaurants'] }); setForm({ name: '', phone: '', address: '' }); setErr(''); },
    onError: (e: any) => setErr(e.response?.data?.message ?? '建立失敗'),
  });

  const [togglingId, setTogglingId] = useState<string | null>(null);

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) => {
      setTogglingId(id);
      return api.patch(`/restaurants/${id}`, { isActive });
    },
    onSuccess: () => {
      setTogglingId(null);
      setToggleErr('');
      qc.invalidateQueries({ queryKey: ['restaurants'] });
    },
    onError: (e: any) => {
      setTogglingId(null);
      setToggleErr(e.response?.data?.message ?? '操作失敗，請重試');
    },
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/restaurants/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['restaurants'] }),
  });

  const update = useMutation({
    mutationFn: ({ id, body }: { id: string; body: typeof editForm }) => api.patch(`/restaurants/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['restaurants'] });
      setEditId(null);
      setEditErr('');
    },
    onError: (e: any) => setEditErr(e.response?.data?.message ?? '更新失敗'),
  });

  const startEdit = (r: Restaurant) => {
    setEditId(r.id);
    setEditForm({ name: r.name, phone: r.phone ?? '', address: r.address ?? '' });
    setEditErr('');
  };

  return (
    <div>
      <h2 style={h2}>餐廳管理</h2>

      <div style={card}>
        <h3 style={h3}>新增餐廳</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input placeholder="餐廳名稱 *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={input} />
          <input placeholder="電話" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={input} />
          <input placeholder="地址" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={input} />
          <button onClick={() => create.mutate(form)} style={btn} disabled={!form.name}>新增</button>
        </div>
        {err && <p style={{ color: 'red', marginTop: 8, fontSize: 13 }}>{err}</p>}
      </div>

      {toggleErr && <p style={{ color: 'red', marginBottom: 8, fontSize: 13 }}>{toggleErr}</p>}

      <div style={card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f0f0f0' }}>
              {['餐廳名稱', '電話', '地址', '狀態', '操作'].map((h) => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {restaurants.map((r) => (
              <tr key={r.id} style={{ borderBottom: '1px solid #eee' }}>
                {editId === r.id ? (
                  <>
                    <td style={td}>
                      <input value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} style={{ ...input, minWidth: 120 }} />
                    </td>
                    <td style={td}>
                      <input value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} style={{ ...input, minWidth: 100 }} />
                    </td>
                    <td style={td} colSpan={2}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        <input value={editForm.address} onChange={(e) => setEditForm({ ...editForm, address: e.target.value })} style={{ ...input, minWidth: 160 }} />
                        {editErr && <span style={{ color: '#ef4444', fontSize: 12 }}>{editErr}</span>}
                      </div>
                    </td>
                    <td style={td}>
                      <button
                        onClick={() => update.mutate({ id: r.id, body: editForm })}
                        disabled={!editForm.name || update.isPending}
                        style={{ ...smBtn, background: '#e94560', color: '#fff' }}
                      >
                        儲存
                      </button>
                      <button onClick={() => setEditId(null)} style={{ ...smBtn, marginLeft: 6 }}>取消</button>
                    </td>
                  </>
                ) : (
                  <>
                    <td style={td}>
                      <Link to={`/admin/restaurants/${r.id}/menu`} style={{ color: '#e94560', textDecoration: 'none', fontWeight: 500 }}>
                        {r.name}
                      </Link>
                    </td>
                    <td style={td}>{r.phone ?? '-'}</td>
                    <td style={td}>{r.address ?? '-'}</td>
                    <td style={td}>
                      <span style={{ color: r.isActive ? '#22c55e' : '#ef4444' }}>
                        {r.isActive ? '啟用' : '停用'}
                      </span>
                    </td>
                    <td style={td}>
                      <Link to={`/admin/restaurants/${r.id}/menu`} style={{ ...smBtn, marginLeft: 0, background: '#e0f0ff', color: '#0ea5e9', textDecoration: 'none', display: 'inline-block' }}>
                        菜單
                      </Link>
                      <button onClick={() => startEdit(r)} style={{ ...smBtn, marginLeft: 6, background: '#fef9c3', color: '#854d0e' }}>
                        編輯
                      </button>
                      <button
                        onClick={() => toggle.mutate({ id: r.id, isActive: !r.isActive })}
                        disabled={togglingId === r.id}
                        style={{ ...smBtn, marginLeft: 6, opacity: togglingId === r.id ? 0.5 : 1 }}
                      >
                        {togglingId === r.id ? '處理中...' : r.isActive ? '停用' : '啟用'}
                      </button>
                      <button onClick={() => { if (confirm('確定刪除？')) remove.mutate(r.id); }} style={{ ...smBtn, marginLeft: 6, background: '#fee2e2', color: '#ef4444' }}>
                        刪除
                      </button>
                    </td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const h2: React.CSSProperties = { margin: '0 0 20px', fontSize: 22 };
const h3: React.CSSProperties = { margin: '0 0 12px', fontSize: 16 };
const card: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: '1.5rem', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,.08)' };
const input: React.CSSProperties = { padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14, minWidth: 160 };
const btn: React.CSSProperties = { padding: '8px 16px', borderRadius: 6, border: 'none', background: '#e94560', color: '#fff', cursor: 'pointer', fontSize: 14 };
const smBtn: React.CSSProperties = { padding: '4px 10px', borderRadius: 6, border: 'none', background: '#f0f0f0', cursor: 'pointer', fontSize: 12 };
const th: React.CSSProperties = { padding: '10px 12px', textAlign: 'left', fontSize: 13 };
const td: React.CSSProperties = { padding: '10px 12px', fontSize: 14 };
