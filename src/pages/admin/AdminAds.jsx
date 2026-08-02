import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Image as ImageIcon, Link2, Eye, EyeOff } from 'lucide-react';
import { AdminLayout } from './Dashboard';
import { useToast } from '../../context/ToastContext';
import api, { adminRequestConfig } from '../../utils/api';

const EMPTY = { title: '', image: '', link: '', isActive: true, order: 0 };

export default function AdminAds() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const { addToast } = useToast();

  const fetchAds = () => {
    setLoading(true);
    api.get('/ads')
      .then((res) => setAds(res.data))
      .catch(() => addToast('Failed to load ads', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchAds();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (ad) => {
    setEditingId(ad._id);
    setForm({
      title: ad.title || '',
      image: ad.image || '',
      link: ad.link || '',
      isActive: ad.isActive !== false,
      order: ad.order || 0,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.image) {
      addToast('Please upload an image first', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await api.put(`/ads/${editingId}`, form, adminRequestConfig);
        addToast('Ad updated', 'success');
      } else {
        await api.post('/ads', form, adminRequestConfig);
        addToast('Ad created', 'success');
      }
      setModalOpen(false);
      fetchAds();
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to save ad', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/ads/${deleteId}`, adminRequestConfig);
      addToast('Ad removed', 'info');
      setDeleteId(null);
      fetchAds();
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete ad', 'error');
    }
  };

  const handleImageUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = '';

    for (const file of files) {
      try {
        const base64 = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(ev.target.result);
          reader.readAsDataURL(file);
        });

        addToast('Uploading image...', 'info');
        const response = await api.post('/upload', { image: base64, folder: 'softtoi/ads' });
        setForm((f) => ({ ...f, image: response.data.url }));
        addToast('Image uploaded', 'success');
      } catch (error) {
        addToast(error.response?.data?.message || 'Failed to upload image', 'error');
      }
    }
  };

  return (
    <AdminLayout title="Ads">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ color: '#9E7B6C', fontSize: '0.95rem' }}>Upload homepage advertisement banners and make them appear on the site.</div>
        <button onClick={openAdd} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={15} /> Add Ad
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gap: '16px' }}>
          {[1,2,3].map((i) => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '16px' }} />)}
        </div>
      ) : ads.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', textAlign: 'center', color: '#9E7B6C', border: '1px solid rgba(248,200,220,0.2)' }}>
          No ads yet. Add your first homepage banner.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {ads.map((ad) => (
            <div key={ad._id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid rgba(248,200,220,0.2)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', padding: '16px' }}>
                <img src={ad.image} alt={ad.title || 'Ad'} style={{ width: '180px', height: '100px', objectFit: 'cover', borderRadius: '12px', background: '#FFF6EC' }} />
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color: '#7A5C4E' }}>{ad.title || 'Untitled ad'}</span>
                    <span style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '999px', background: ad.isActive ? 'rgba(34,197,94,0.12)' : 'rgba(107,91,246,0.1)', color: ad.isActive ? '#15803d' : '#6B5CF6', fontWeight: 700 }}>
                      {ad.isActive ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#9E7B6C', marginBottom: '8px' }}>{ad.link ? <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}><Link2 size={13} /> {ad.link}</span> : 'No link set'}</div>
                  <div style={{ fontSize: '0.78rem', color: '#B48C78' }}>Order: {ad.order || 0}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto', alignItems: 'center' }}>
                  <button onClick={() => openEdit(ad)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #EED6C4', background: '#fff', cursor: 'pointer' }}><Edit2 size={15} color="#7A5C4E" /></button>
                  <button onClick={() => setDeleteId(ad._id)} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '38px', height: '38px', borderRadius: '10px', border: '1px solid #F8C8DC', background: '#fff', cursor: 'pointer' }}><Trash2 size={15} color="#C44569" /></button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,5,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1200 }}>
          <div style={{ width: '100%', maxWidth: '620px', background: '#fff', borderRadius: '20px', padding: '24px', boxShadow: '0 20px 60px rgba(0,0,0,0.16)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#7A5C4E' }}>{editingId ? 'Edit ad' : 'Add ad'}</h3>
              <button onClick={() => setModalOpen(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#9E7B6C' }}>Close</button>
            </div>
            <form onSubmit={handleSave} style={{ display: 'grid', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, color: '#7A5C4E' }}>Title</label>
                <input className="form-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Summer sale" />
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, color: '#7A5C4E' }}>Image</label>
                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 14px', borderRadius: '10px', border: '1px solid #EED6C4', background: '#FFF6EC', color: '#7A5C4E', cursor: 'pointer', fontWeight: 600 }}>
                    <ImageIcon size={15} /> Upload image
                    <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
                  </label>
                  {form.image && <img src={form.image} alt="Preview" style={{ width: '88px', height: '56px', objectFit: 'cover', borderRadius: '10px', border: '1px solid rgba(248,200,220,0.2)' }} />}
                </div>
              </div>

              <div>
                <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, color: '#7A5C4E' }}>Link (optional)</label>
                <input className="form-input" value={form.link} onChange={(e) => setForm((f) => ({ ...f, link: e.target.value }))} placeholder="https://example.com" />
              </div>

              <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#7A5C4E', fontWeight: 600 }}>
                  <input type="checkbox" checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />
                  Show on homepage
                </label>
                <div style={{ flex: 1, minWidth: '140px' }}>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, color: '#7A5C4E' }}>Order</label>
                  <input className="form-input" type="number" value={form.order} onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) || 0 }))} />
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px' }}>
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary" style={{ padding: '10px 16px' }}>Cancel</button>
                <button type="submit" className="btn-primary" disabled={saving} style={{ padding: '10px 16px' }}>{saving ? 'Saving...' : 'Save ad'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,5,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1300 }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '20px', width: '100%', maxWidth: '420px' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '8px' }}>Delete ad?</h3>
            <p style={{ color: '#9E7B6C', marginBottom: '16px' }}>This will remove the ad banner from the homepage.</p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button onClick={() => setDeleteId(null)} className="btn-secondary" style={{ padding: '10px 14px' }}>Cancel</button>
              <button onClick={handleDelete} className="btn-primary" style={{ padding: '10px 14px', background: '#C44569' }}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
