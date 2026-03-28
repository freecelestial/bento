import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../../lib/api';

interface User {
  id: string; email: string; name: string; role: string; isActive: boolean; createdAt: string;
}

interface EditState {
  user: User;
  name: string;
  email: string;
  role: string;
}

export default function UsersPage() {
  const qc = useQueryClient();
  const [form, setForm] = useState({ email: '', name: '', role: 'EMPLOYEE' });
  const [err, setErr] = useState('');
  const [editState, setEditState] = useState<EditState | null>(null);

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () => api.get('/users').then((r) => r.data),
  });

  const create = useMutation({
    mutationFn: (body: { email: string; name: string; role: string }) => api.post('/users', body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setForm({ email: '', name: '', role: 'EMPLOYEE' });
      setErr('');
    },
    onError: (e: any) => setErr(e.response?.data?.message ?? '建立失敗'),
  });

  const toggle = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      api.patch(`/users/${id}`, { isActive }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/users/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['users'] }),
    onError: (e: any) => alert(e.response?.data?.message ?? '刪除失敗'),
  });

  const update = useMutation({
    mutationFn: ({ id, name, email, role }: { id: string; name: string; email: string; role: string }) =>
      api.patch(`/users/${id}`, { name, email, role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      setEditState(null);
    },
    onError: (e: any) => alert(e.response?.data?.message ?? '更新失敗'),
  });

  const firstAdminId = users
    .filter((u) => u.role === 'ADMIN')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())[0]?.id;

  return (
    <div>
      <h2 style={h2}>使用者管理</h2>

      <div style={card}>
        <h3 style={h3}>新增員工</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <input placeholder="姓名" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} style={input} />
          <input placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} style={input} />
          <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14 }}>
            <span style={{ whiteSpace: 'nowrap' }}>角色</span>
            <select
              aria-label="新增角色"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              style={{ ...input, minWidth: 100 }}
            >
              <option value="EMPLOYEE">員工</option>
              <option value="ADMIN">管理者</option>
            </select>
          </label>
          <button onClick={() => create.mutate(form)} style={btn} disabled={!form.name || !form.email}>
            新增（密碼將印在後端 log）
          </button>
        </div>
        {err && <p style={{ color: 'red', marginTop: 8, fontSize: 13 }}>{err}</p>}
      </div>

      <div style={card}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#f0f0f0' }}>
              {['姓名', 'Email', '角色', '狀態', '操作'].map((h) => (
                <th key={h} style={th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={td}>{u.name}</td>
                <td style={td}>{u.email}</td>
                <td style={td}>{u.role === 'ADMIN' ? '管理者' : '員工'}</td>
                <td style={td}>
                  <span style={{ color: u.isActive ? '#22c55e' : '#ef4444' }}>
                    {u.isActive ? '啟用' : '停用'}
                  </span>
                </td>
                <td style={td}>
                  <button
                    onClick={() => setEditState({ user: u, name: u.name, email: u.email, role: u.role })}
                    style={smBtn}
                  >
                    編輯
                  </button>
                  {u.id !== firstAdminId && (
                    <>
                      <button onClick={() => toggle.mutate({ id: u.id, isActive: !u.isActive })} style={{ ...smBtn, marginLeft: 6 }}>
                        {u.isActive ? '停用' : '啟用'}
                      </button>
                      <button onClick={() => { if (confirm('確定刪除？')) remove.mutate(u.id); }} style={{ ...smBtn, marginLeft: 6, background: '#fee2e2', color: '#ef4444' }}>
                        刪除
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editState && (
        <div
          role="dialog"
          aria-label="編輯使用者"
          style={overlay}
          onClick={(e) => { if (e.target === e.currentTarget) setEditState(null); }}
        >
          <div style={modal}>
            <h3 style={{ margin: '0 0 16px', fontSize: 16 }}>編輯使用者</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <label style={labelStyle}>
                姓名
                <input
                  aria-label="姓名"
                  value={editState.name}
                  onChange={(e) => setEditState({ ...editState, name: e.target.value })}
                  style={{ ...input, width: '100%', boxSizing: 'border-box' }}
                />
              </label>
              <label style={labelStyle}>
                Email
                <input
                  aria-label="Email"
                  type="email"
                  value={editState.email}
                  onChange={(e) => setEditState({ ...editState, email: e.target.value })}
                  style={{ ...input, width: '100%', boxSizing: 'border-box' }}
                />
              </label>
              <label style={labelStyle}>
                角色
                <select
                  aria-label="角色"
                  value={editState.role}
                  disabled={editState.user.id === firstAdminId}
                  onChange={(e) => setEditState({ ...editState, role: e.target.value })}
                  style={{ ...input, width: '100%', boxSizing: 'border-box' }}
                >
                  <option value="EMPLOYEE">員工</option>
                  <option value="ADMIN">管理者</option>
                </select>
              </label>
            </div>
            <div style={{ display: 'flex', gap: 8, marginTop: 20, justifyContent: 'flex-end' }}>
              <button onClick={() => setEditState(null)} style={smBtn}>取消</button>
              <button
                onClick={() => update.mutate({ id: editState.user.id, name: editState.name, email: editState.email, role: editState.role })}
                style={btn}
                disabled={!editState.name.trim()}
              >
                儲存
              </button>
            </div>
          </div>
        </div>
      )}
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
const overlay: React.CSSProperties = { position: 'fixed', inset: 0, background: 'rgba(0,0,0,.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 };
const modal: React.CSSProperties = { background: '#fff', borderRadius: 12, padding: '1.5rem', width: 360, boxShadow: '0 8px 32px rgba(0,0,0,.16)' };
const labelStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: '#555' };
