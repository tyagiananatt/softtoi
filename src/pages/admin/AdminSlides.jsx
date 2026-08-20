import { useEffect, useState } from 'react';
import { Plus, Edit2, Trash2, Image as ImageIcon, Link2, Eye, EyeOff, Upload, X } from 'lucide-react';
import { AdminLayout } from './Dashboard';
import { useToast } from '../../context/ToastContext';
import api, { adminRequestConfig } from '../../utils/api';

const EMPTY = { mainHeading: '', subHeading: '', image: '', buttonText: '', buttonLink: '', isActive: true, order: 0, isFullPhoto: false };
const IMAGE_DIMENSIONS = { recommended: '1920 × 1080px', mobile: '800 × 450px', desktop: '1200 × 675px', ratio: '16:9' };

export default function AdminSlides() {
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const { addToast } = useToast();

  const fetchSlides = () => {
    setLoading(true);
    api.get('/slides')
      .then((res) => setSlides(res.data))
      .catch(() => addToast('Failed to load slides', 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const openAdd = () => {
    setEditingId(null);
    setForm(EMPTY);
    setImagePreview(null);
    setModalOpen(true);
  };

  const openEdit = (slide) => {
    setEditingId(slide._id);
    setForm({
      mainHeading: slide.mainHeading || '',
      subHeading: slide.subHeading || '',
      image: slide.image || '',
      buttonText: slide.buttonText || '',
      buttonLink: slide.buttonLink || '',
      isActive: slide.isActive !== false,
      order: slide.order || 0,
      isFullPhoto: slide.isFullPhoto || false,
    });
    setImagePreview(slide.image || null);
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
        await api.put(`/slides/${editingId}`, form, adminRequestConfig);
        addToast('slide updated', 'success');
      } else {
        await api.post('/slides', form, adminRequestConfig);
        addToast('slide created', 'success');
      }
      setModalOpen(false);
      fetchSlides();
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to save slide', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/slides/${deleteId}`, adminRequestConfig);
      addToast('slide removed', 'info');
      setDeleteId(null);
      fetchSlides();
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete slide', 'error');
    }
  };

  const processFile = async (file) => {
    if (!file.type.startsWith('image/')) {
      addToast('Please upload an image file', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addToast('Image must be smaller than 5MB', 'error');
      return;
    }

    setUploadingImage(true);
    try {
      // Show preview
      const reader = new FileReader();
      reader.onload = (e) => setImagePreview(e.target.result);
      reader.readAsDataURL(file);

      // Upload
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.readAsDataURL(file);
      });

      addToast('Uploading image...', 'info');
      const response = await api.post('/upload', { image: base64, folder: 'softtoi/slides' });
      setForm((f) => ({ ...f, image: response.data.url }));
      addToast('Image uploaded successfully!', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to upload image', 'error');
      setImagePreview(null);
    } finally {
      setUploadingImage(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) processFile(file);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) processFile(file);
  };

  const removeImage = () => {
    setForm((f) => ({ ...f, image: '' }));
    setImagePreview(null);
  };

  return (
    <AdminLayout title="slides">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '12px', flexWrap: 'wrap' }}>
        <div style={{ color: '#9E7B6C', fontSize: '0.95rem' }}>Upload homepage advertisement banners and make them appear on the site.</div>
        <button onClick={openAdd} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Plus size={15} /> Add slide
        </button>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gap: '16px' }}>
          {[1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: '120px', borderRadius: '16px' }} />)}
        </div>
      ) : slides.length === 0 ? (
        <div style={{ background: '#fff', borderRadius: '16px', padding: '28px', textAlign: 'center', color: '#9E7B6C', border: '1px solid rgba(248,200,220,0.2)' }}>
          No slides yet. Add your first homepage banner.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {slides.map((slide) => (
            <div key={slide._id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid rgba(248,200,220,0.2)', overflow: 'hidden' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', padding: '16px' }}>
                <img src={slide.image} alt={slide.mainHeading || 'slide'} style={{ width: '180px', height: '100px', objectFit: 'cover', borderRadius: '12px', background: '#FFF6EC' }} />
                <div style={{ flex: 1, minWidth: '220px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 800, color: '#7A5C4E' }}>{slide.mainHeading || 'Untitled slide'}</span>
                    <span style={{ fontSize: '0.7rem', padding: '4px 8px', borderRadius: '999px', background: slide.isActive ? 'rgba(34,197,94,0.12)' : 'rgba(107,91,246,0.1)', color: slide.isActive ? '#22c55e' : '#6b5cf6' }}>
                      {slide.isActive ? '✓ Active' : '✗ Hidden'}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: '#9E7B6C', marginBottom: '8px' }}>
                    {slide.link ? (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <Link2 size={13} />
                        <a href={slide.link} target="_blank" rel="noreferrer" style={{ color: '#C44569', textDecoration: 'none' }}>
                          {slide.link.substring(0, 40)}...
                        </a>
                      </span>
                    ) : (
                      'No link'
                    )}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#B48C78' }}>Order: {slide.order || 0}</div>
                </div>
                <div style={{ display: 'flex', gap: '8px', marginLeft: 'auto', alignItems: 'center' }}>
                  <button
                    onClick={() => openEdit(slide)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      border: '1px solid rgba(196,69,105,0.2)',
                      background: '#FFF6EC',
                      cursor: 'pointer',
                      color: '#C44569',
                    }}
                    title="Edit slide"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    onClick={() => setDeleteId(slide._id)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '38px',
                      height: '38px',
                      borderRadius: '10px',
                      border: '1px solid rgba(196,69,105,0.2)',
                      background: '#FFF6EC',
                      cursor: 'pointer',
                      color: '#E85D75',
                    }}
                    title="Delete slide"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ═══ ADD/EDIT MODAL ═══ */}
      {modalOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,5,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1200 }}>
          <div style={{ width: '100%', maxWidth: '680px', background: '#fff', borderRadius: '20px', padding: '28px', boxShadow: '0 20px 60px rgba(0,0,0,0.16)', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: '#7A5C4E' }}>{editingId ? '✏️ Edit slide' : '➕ Create New slide'}</h3>
              <button
                onClick={() => setModalOpen(false)}
                style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: '#9E7B6C', fontSize: '1.5rem' }}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'grid', gap: '18px' }}>
              {/* Full Photo Mode Toggle */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#7A5C4E', fontWeight: 600, cursor: 'pointer', background: '#FFF6EC', padding: '12px', borderRadius: '12px', border: '1px solid rgba(196,69,105,0.2)' }}>
                <input
                  type="checkbox"
                  checked={form.isFullPhoto}
                  onChange={(e) => setForm((f) => ({ ...f, isFullPhoto: e.target.checked }))}
                  style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#C44569' }}
                />
                Full Photo Mode (No text, photo covers entire slide)
              </label>

              {!form.isFullPhoto && (
                <>
                  {/* Main Heading */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: '#7A5C4E' }}>Main Heading</label>
                <input
                  className="form-input"
                  value={form.mainHeading}
                  onChange={(e) => setForm((f) => ({ ...f, mainHeading: e.target.value }))}
                  placeholder="e.g., Summer Sale 2024"
                />
              </div>

              {/* Sub Heading */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: '#7A5C4E' }}>Sub Heading</label>
                <input
                  className="form-input"
                  value={form.subHeading}
                  onChange={(e) => setForm((f) => ({ ...f, subHeading: e.target.value }))}
                  placeholder="e.g., Get up to 50% off on all handmade crochet items"
                />
              </div>

              {/* Button Text */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: '#7A5C4E' }}>Button Text</label>
                <input
                  className="form-input"
                  value={form.buttonText}
                  onChange={(e) => setForm((f) => ({ ...f, buttonText: e.target.value }))}
                  placeholder="e.g., Shop Now"
                />
              </div>
              </>
              )}



              {/* Image Upload Section */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: '#7A5C4E' }}>
                  slide Image <span style={{ color: '#C44569' }}>*</span>
                </label>

                {/* Dimension Guidelines */}
                <div style={{
                  background: '#F8F6F2',
                  border: '1px solid rgba(196,69,105,0.08)',
                  borderRadius: '12px',
                  padding: '12px 14px',
                  marginBottom: '12px',
                  fontSize: '0.8rem',
                  color: '#7A5C4E'
                }}>
                  <div style={{ fontWeight: 700, marginBottom: '6px' }}>📐 Recommended Dimensions:</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                    <div>Mobile: {IMAGE_DIMENSIONS.mobile}</div>
                    <div>Desktop: {IMAGE_DIMENSIONS.desktop}</div>
                    <div>Optimal: {IMAGE_DIMENSIONS.recommended}</div>
                    <div>Ratio: {IMAGE_DIMENSIONS.ratio}</div>
                  </div>
                </div>

                {/* Drag & Drop Upload Area */}
                {!form.image && (
                  <div
                    onDragEnter={handleDrag}
                    onDragLeave={handleDrag}
                    onDragOver={handleDrag}
                    onDrop={handleDrop}
                    style={{
                      border: dragActive ? '2px dashed #C44569' : '2px dashed #EED6C4',
                      borderRadius: '14px',
                      padding: '28px',
                      textAlign: 'center',
                      background: dragActive ? 'rgba(196,69,105,0.05)' : '#FFF6EC',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    <label style={{ cursor: 'pointer', display: 'block' }}>
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '12px' }}>
                        <Upload size={32} color="#C44569" />
                      </div>
                      <div style={{ fontWeight: 700, color: '#7A5C4E', marginBottom: '4px' }}>
                        {dragActive ? 'Drop image here' : 'Drag and drop or click to upload'}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: '#9E7B6C' }}>PNG, JPG, WebP • Max 5MB</div>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        hidden
                        disabled={uploadingImage}
                      />
                    </label>
                  </div>
                )}

                {/* Image Preview */}
                {(form.image || imagePreview) && (
                  <div style={{ marginTop: '12px', position: 'relative' }}>
                    <div style={{ borderRadius: '12px', overflow: 'hidden', background: '#FFF6EC', maxHeight: '300px' }}>
                      <img
                        src={form.image || imagePreview}
                        alt="Preview"
                        style={{ width: '100%', height: 'auto', display: 'block' }}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={uploadingImage}
                      style={{
                        position: 'absolute',
                        top: '8px',
                        right: '8px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: 'rgba(26,10,5,0.7)',
                        border: 'none',
                        color: '#fff',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <X size={16} />
                    </button>
                    {uploadingImage && (
                      <div style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(26,10,5,0.4)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '12px',
                      }}>
                        <div style={{ color: '#fff', fontSize: '0.9rem', fontWeight: 700 }}>⏳ Uploading...</div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Link */}
              <div>
                <label style={{ display: 'block', marginBottom: '8px', fontWeight: 700, color: '#7A5C4E' }}>Link (optional)</label>
                <input
                  className="form-input"
                  value={form.buttonLink}
                  onChange={(e) => setForm((f) => ({ ...f, buttonLink: e.target.value }))}
                  placeholder="https://example.com or /products"
                />
                <div style={{ fontSize: '0.75rem', color: '#9E7B6C', marginTop: '4px' }}>
                  Leave blank to show image without a link
                </div>
              </div>

              {/* Active Status & Order */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#7A5C4E', fontWeight: 600, cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                    style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                  />
                  Show on homepage
                </label>
                <div>
                  <label style={{ display: 'block', marginBottom: '6px', fontWeight: 700, color: '#7A5C4E' }}>Display Order</label>
                  <input
                    className="form-input"
                    type="number"
                    value={form.order}
                    onChange={(e) => setForm((f) => ({ ...f, order: Number(e.target.value) || 0 }))}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px', paddingTop: '14px', borderTop: '1px solid rgba(196,69,105,0.1)' }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="btn-secondary"
                  style={{ padding: '11px 18px' }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary"
                  disabled={saving || uploadingImage || !form.image}
                  style={{ padding: '11px 18px', opacity: !form.image ? 0.5 : 1 }}
                >
                  {saving ? '⏳ Saving...' : editingId ? '💾 Update slide' : '✨ Create slide'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ═══ DELETE CONFIRMATION ═══ */}
      {deleteId && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(26,10,5,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', zIndex: 1300 }}>
          <div style={{ background: '#fff', borderRadius: '16px', padding: '24px', width: '100%', maxWidth: '420px', boxShadow: '0 10px 40px rgba(0,0,0,0.12)' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '8px' }}>🗑️ Delete slide?</h3>
            <p style={{ color: '#9E7B6C', marginBottom: '20px', lineHeight: 1.5 }}>
              This will permanently remove the slide banner from the homepage. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                onClick={() => setDeleteId(null)}
                className="btn-secondary"
                style={{ padding: '10px 14px' }}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="btn-primary"
                style={{ padding: '10px 14px', background: '#C44569' }}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
