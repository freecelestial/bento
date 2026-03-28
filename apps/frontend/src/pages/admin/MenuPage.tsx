import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams, Link } from 'react-router-dom';
import api from '../../lib/api';

interface MenuItem {
  id: string; name: string; description?: string; price: number; imageUrl?: string; isAvailable: boolean;
}

export default function MenuPage() {
  const { restaurantId } = useParams<{ restaurantId: string }>();
  const qc = useQueryClient();
  const [form, setForm] = useState({ name: '', description: '', price: '', imageUrl: '' });
  const [fieldErrors, setFieldErrors] = useState({ name: '', price: '' });
  const [err, setErr] = useState('');
  const [imagePreview, setImagePreview] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ name: '', description: '', price: '', imageUrl: '' });
  const [editPreview, setEditPreview] = useState('');
  const [editFieldErrors, setEditFieldErrors] = useState({ name: '', price: '' });
  const [editErr, setEditErr] = useState('');

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      setForm((f) => ({ ...f, imageUrl: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const validate = () => {
    const errors = { name: '', price: '' };
    if (!form.name.trim()) errors.name = '請填寫餐點名稱';
    if (!form.price) errors.price = '請填寫價格';
    else if (parseInt(form.price) <= 0) errors.price = '價格必須大於 0';
    setFieldErrors(errors);
    return !errors.name && !errors.price;
  };

  const { data: items = [] } = useQuery<MenuItem[]>({
    queryKey: ['menu-items', restaurantId],
    queryFn: () => api.get(`/restaurants/${restaurantId}/menu-items`).then((r) => r.data),
  });

  const create = useMutation({
    mutationFn: () => api.post(`/restaurants/${restaurantId}/menu-items`, {
      name: form.name,
      description: form.description || undefined,
      price: parseInt(form.price),
      imageUrl: form.imageUrl || undefined,
    }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu-items', restaurantId] });
      setForm({ name: '', description: '', price: '', imageUrl: '' });
      setFieldErrors({ name: '', price: '' });
      setErr('');
      setImagePreview('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    },
    onError: (e: any) => setErr(e.response?.data?.message ?? '建立失敗'),
  });

  const toggle = useMutation({
    mutationFn: ({ id, isAvailable }: { id: string; isAvailable: boolean }) =>
      api.patch(`/restaurants/${restaurantId}/menu-items/${id}`, { isAvailable }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menu-items', restaurantId] }),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/restaurants/${restaurantId}/menu-items/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['menu-items', restaurantId] }),
  });

  const updateItem = useMutation({
    mutationFn: ({ id, body }: { id: string; body: { name: string; description?: string; price: number; imageUrl?: string } }) =>
      api.patch(`/restaurants/${restaurantId}/menu-items/${id}`, body),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['menu-items', restaurantId] });
      setEditId(null);
      setEditErr('');
    },
    onError: (e: any) => setEditErr(e.response?.data?.message ?? '更新失敗'),
  });

  const validateEdit = () => {
    const errors = { name: '', price: '' };
    if (!editForm.name.trim()) errors.name = '請填寫餐點名稱';
    if (!editForm.price) errors.price = '請填寫價格';
    else if (parseInt(editForm.price) <= 0) errors.price = '價格必須大於 0';
    setEditFieldErrors(errors);
    return !errors.name && !errors.price;
  };

  const startEditItem = (item: MenuItem) => {
    setEditId(item.id);
    setEditForm({ name: item.name, description: item.description ?? '', price: String(item.price), imageUrl: item.imageUrl ?? '' });
    setEditPreview(item.imageUrl ?? '');
    setEditFieldErrors({ name: '', price: '' });
    setEditErr('');
  };

  const handleEditImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setEditPreview(base64);
      setEditForm((f) => ({ ...f, imageUrl: base64 }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <Link to="/admin/restaurants" style={{ color: '#888', textDecoration: 'none', fontSize: 14 }}>← 餐廳管理</Link>
        <h2 style={{ margin: 0, fontSize: 22 }}>菜單管理</h2>
      </div>

      <div style={card}>
        <h3 style={h3}>新增餐點</h3>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'flex-start' }}>
          <div style={fieldWrap}>
            <input
              placeholder="餐點名稱 *"
              value={form.name}
              onChange={(e) => { setForm({ ...form, name: e.target.value }); if (fieldErrors.name) setFieldErrors({ ...fieldErrors, name: '' }); }}
              style={{ ...input, ...(fieldErrors.name ? inputErr : {}) }}
            />
            {fieldErrors.name && <span style={errText}>{fieldErrors.name}</span>}
          </div>
          <div style={fieldWrap}>
            <input
              placeholder="價格（元）*"
              type="number"
              value={form.price}
              onChange={(e) => { setForm({ ...form, price: e.target.value }); if (fieldErrors.price) setFieldErrors({ ...fieldErrors, price: '' }); }}
              style={{ ...input, width: 100, ...(fieldErrors.price ? inputErr : {}) }}
            />
            {fieldErrors.price && <span style={errText}>{fieldErrors.price}</span>}
          </div>
          <input placeholder="描述" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} style={input} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              style={{ display: 'none' }}
              onChange={handleImageSelect}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              style={{ ...input, cursor: 'pointer', background: '#fff', color: '#555', whiteSpace: 'nowrap' }}
            >
              {imagePreview ? '重新選擇' : '選擇圖片'}
            </button>
            {imagePreview && (
              <img
                src={imagePreview}
                alt="預覽"
                style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 6, border: '2px solid #22c55e', display: 'block' }}
              />
            )}
          </div>
          <button onClick={() => { if (validate()) create.mutate(); }} style={btn}>新增</button>
          <button
            type="button"
            onClick={() => {
              setForm({ name: '', description: '', price: '', imageUrl: '' });
              setFieldErrors({ name: '', price: '' });
              setErr('');
              setImagePreview('');
              if (fileInputRef.current) fileInputRef.current.value = '';
            }}
            style={{ ...btn, background: '#f0f0f0', color: '#555' }}
          >
            重置
          </button>
        </div>
        {err && <p style={{ color: '#ef4444', marginTop: 8, fontSize: 13 }}>{err}</p>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 16 }}>
        {items.map((item) => (
          <div key={item.id} style={{ ...card, marginBottom: 0, opacity: item.isAvailable ? 1 : 0.6 }}>
            {editId === item.id ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input
                  ref={editFileInputRef}
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={handleEditImageSelect}
                />
                {editPreview && (
                  <img src={editPreview} alt="預覽" style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }} />
                )}
                <button type="button" onClick={() => editFileInputRef.current?.click()} style={{ ...smBtn, background: '#f0f0f0' }}>
                  {editPreview ? '換圖片' : '選擇圖片'}
                </button>
                <div>
                  <input
                    placeholder="餐點名稱 *"
                    value={editForm.name}
                    onChange={(e) => { setEditForm({ ...editForm, name: e.target.value }); if (editFieldErrors.name) setEditFieldErrors({ ...editFieldErrors, name: '' }); }}
                    style={{ ...input, width: '100%', boxSizing: 'border-box', ...(editFieldErrors.name ? inputErr : {}) }}
                  />
                  {editFieldErrors.name && <span style={errText}>{editFieldErrors.name}</span>}
                </div>
                <div>
                  <input
                    placeholder="價格（元）*"
                    type="number"
                    value={editForm.price}
                    onChange={(e) => { setEditForm({ ...editForm, price: e.target.value }); if (editFieldErrors.price) setEditFieldErrors({ ...editFieldErrors, price: '' }); }}
                    style={{ ...input, width: '100%', boxSizing: 'border-box', ...(editFieldErrors.price ? inputErr : {}) }}
                  />
                  {editFieldErrors.price && <span style={errText}>{editFieldErrors.price}</span>}
                </div>
                <input
                  placeholder="描述"
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  style={{ ...input, width: '100%', boxSizing: 'border-box' }}
                />
                {editErr && <span style={{ color: '#ef4444', fontSize: 12 }}>{editErr}</span>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => { if (validateEdit()) updateItem.mutate({ id: item.id, body: { name: editForm.name, description: editForm.description || undefined, price: parseInt(editForm.price), imageUrl: editForm.imageUrl || undefined } }); }}
                    disabled={updateItem.isPending}
                    style={{ ...smBtn, background: '#e94560', color: '#fff' }}
                  >
                    儲存
                  </button>
                  <button onClick={() => setEditId(null)} style={smBtn}>取消</button>
                </div>
              </div>
            ) : (
              <>
                {item.imageUrl && (
                  <img src={item.imageUrl} alt={item.name} style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 6, marginBottom: 10 }} onError={(e) => (e.currentTarget.style.display = 'none')} />
                )}
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{item.name}</div>
                {item.description && <div style={{ color: '#888', fontSize: 13, marginBottom: 6 }}>{item.description}</div>}
                <div style={{ color: '#e94560', fontWeight: 600, marginBottom: 10 }}>NT$ {item.price}</div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button onClick={() => startEditItem(item)} style={{ ...smBtn, background: '#fef9c3', color: '#854d0e' }}>
                    編輯
                  </button>
                  <button onClick={() => toggle.mutate({ id: item.id, isAvailable: !item.isAvailable })} style={smBtn}>
                    {item.isAvailable ? '下架' : '上架'}
                  </button>
                  <button onClick={() => { if (confirm('確定刪除？')) remove.mutate(item.id); }} style={{ ...smBtn, background: '#fee2e2', color: '#ef4444' }}>
                    刪除
                  </button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const h3: React.CSSProperties = { margin: '0 0 12px', fontSize: 16 };
const card: React.CSSProperties = { background: '#fff', borderRadius: 10, padding: '1.5rem', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,.08)' };
const input: React.CSSProperties = { padding: '8px 12px', borderRadius: 6, border: '1px solid #ddd', fontSize: 14, minWidth: 140 };
const inputErr: React.CSSProperties = { border: '1px solid #ef4444' };
const fieldWrap: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 4 };
const errText: React.CSSProperties = { color: '#ef4444', fontSize: 12 };
const btn: React.CSSProperties = { padding: '8px 16px', borderRadius: 6, border: 'none', background: '#e94560', color: '#fff', cursor: 'pointer', fontSize: 14 };
const smBtn: React.CSSProperties = { padding: '4px 10px', borderRadius: 6, border: 'none', background: '#f0f0f0', cursor: 'pointer', fontSize: 12 };
