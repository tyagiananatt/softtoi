import { useState, useEffect, useRef } from 'react';
import { AdminLayout } from './Dashboard';
import { useToast } from '../../context/ToastContext';
import { Search, Image as ImgIcon, MessageSquare, Plus, Trash2 } from 'lucide-react';
import api, { adminRequestConfig } from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminCustomRequests() {
  const [activeTab, setActiveTab] = useState('requests'); // 'requests' | 'creations'
  
  // Custom Requests State
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Previous Creations State
  const [creations, setCreations] = useState([]);
  const [creationForm, setCreationForm] = useState({ productName: '', customerFeedback: '', image: '' });
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [zoomedImage, setZoomedImage] = useState(null);
  const { addToast } = useToast();

  const fetchRequests = async () => {
    try {
      const response = await api.get('/customRequests', adminRequestConfig);
      setRequests(response.data);
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to load requests', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchCreations = async () => {
    try {
      const response = await api.get('/previousCreations');
      setCreations(response.data);
    } catch (error) {
      addToast('Failed to load previous creations', 'error');
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchCreations();
  }, []);

  // --- Custom Requests Actions ---
  const updateStatus = async (id, status) => {
    try {
      await api.put(`/customRequests/${id}/status`, { status }, adminRequestConfig);
      setRequests(reqs => reqs.map(r => r._id === id ? { ...r, status } : r));
      addToast(`Status updated to ${status}`, 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to update status', 'error');
    }
  };

  const deleteRequest = async (id) => {
    if (!window.confirm('Are you sure you want to delete this custom request?')) return;
    try {
      await api.delete(`/customRequests/${id}`, adminRequestConfig);
      setRequests(reqs => reqs.filter(r => r._id !== id));
      addToast('Request deleted', 'success');
    } catch (error) {
      addToast('Failed to delete request', 'error');
    }
  };

  const filteredRequests = requests.filter(r => 
    r.customerName.toLowerCase().includes(search.toLowerCase()) || 
    r.productDetails.toLowerCase().includes(search.toLowerCase()) ||
    r.email.toLowerCase().includes(search.toLowerCase())
  );

  // --- Previous Creations Actions ---
  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    try {
      const base64 = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (ev) => resolve(ev.target.result);
        reader.readAsDataURL(file);
      });

      const response = await api.post('/upload', { 
        image: base64, 
        folder: 'softtoi/creations' 
      });
      
      setCreationForm({ ...creationForm, image: response.data.url });
      addToast('Image uploaded successfully!', 'success');
    } catch (error) {
      console.error('Upload failed:', error);
      addToast('Failed to upload image.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleAddCreation = async (e) => {
    e.preventDefault();
    if (!creationForm.productName || !creationForm.image || !creationForm.customerFeedback) {
      return addToast('Please fill all fields and upload an image', 'error');
    }

    try {
      const res = await api.post('/previousCreations', creationForm, adminRequestConfig);
      setCreations([res.data, ...creations]);
      setCreationForm({ productName: '', customerFeedback: '', image: '' });
      addToast('Previous Creation added!', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to add creation', 'error');
    }
  };

  const deleteCreation = async (id) => {
    if (!window.confirm('Delete this previous creation?')) return;
    try {
      await api.delete(`/previousCreations/${id}`, adminRequestConfig);
      setCreations(creations.filter(c => c._id !== id));
      addToast('Creation deleted', 'success');
    } catch (error) {
      addToast('Failed to delete', 'error');
    }
  };

  return (
    <AdminLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#1A0A05' }}>Custom Orders</h1>
      </div>

      <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', borderBottom: '1px solid #E5E7EB', paddingBottom: '12px' }}>
        <button 
          onClick={() => setActiveTab('requests')}
          style={{ 
            padding: '8px 16px', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer',
            background: activeTab === 'requests' ? '#1A0A05' : 'transparent',
            color: activeTab === 'requests' ? '#fff' : '#6B7280'
          }}>
          Customer Requests
        </button>
        <button 
          onClick={() => setActiveTab('creations')}
          style={{ 
            padding: '8px 16px', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer',
            background: activeTab === 'creations' ? '#1A0A05' : 'transparent',
            color: activeTab === 'creations' ? '#fff' : '#6B7280'
          }}>
          Previous Creations
        </button>
      </div>

      {activeTab === 'requests' && (
        <>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
            <div style={{ position: 'relative', width: '300px' }}>
              <Search size={18} color="#9CA3AF" style={{ position: 'absolute', left: 14, top: 11 }} />
              <input
                type="text"
                placeholder="Search requests..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ width: '100%', padding: '10px 14px 10px 40px', borderRadius: '12px', border: '1px solid #E5E7EB', outline: 'none', fontSize: '0.9rem' }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gap: '16px' }}>
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton" style={{ height: 120, borderRadius: 16 }} />)}
            </div>
          ) : filteredRequests.length === 0 ? (
            <div style={{ padding: '60px', textAlign: 'center', background: '#fff', borderRadius: '24px', border: '1px dashed #E5E7EB' }}>
              <MessageSquare size={48} color="#D1D5DB" style={{ margin: '0 auto 16px' }} />
              <div style={{ fontSize: '1.1rem', fontWeight: 600, color: '#4B5563' }}>No custom requests found</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '16px' }}>
              {filteredRequests.map(req => (
                <motion.div 
                  key={req._id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  style={{ background: '#fff', padding: '24px', borderRadius: '24px', boxShadow: '0 4px 16px rgba(0,0,0,0.04)', display: 'flex', gap: '24px', border: '1px solid #F3F4F6' }}
                >
                  {req.referenceImage ? (
                    <div onClick={() => setZoomedImage(req.referenceImage)} style={{ flexShrink: 0, width: '140px', height: '140px', borderRadius: '16px', overflow: 'hidden', cursor: 'zoom-in', border: '1px solid #F3F4F6' }}>
                      <img src={req.referenceImage} alt="Reference" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    </div>
                  ) : (
                    <div style={{ flexShrink: 0, width: '140px', height: '140px', borderRadius: '16px', background: '#F9FAFB', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9CA3AF', border: '1px dashed #E5E7EB' }}>
                      <ImgIcon size={24} style={{ marginBottom: '8px' }} />
                      <span style={{ fontSize: '0.75rem', fontWeight: 500 }}>No Image</span>
                    </div>
                  )}

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                      <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1A0A05', margin: '0 0 4px 0' }}>{req.customerName}</h3>
                        <div style={{ fontSize: '0.85rem', color: '#6B7280', display: 'flex', gap: '12px' }}>
                          <span>{req.email}</span>
                          <span>•</span>
                          <span>{req.phone}</span>
                        </div>
                      </div>
                      
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <select
                          value={req.status}
                          onChange={(e) => updateStatus(req._id, e.target.value)}
                          style={{
                            padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, outline: 'none', cursor: 'pointer', border: 'none',
                            background: req.status === 'completed' ? '#D1FAE5' : req.status === 'reviewed' ? '#DBEAFE' : '#FEF3C7',
                            color: req.status === 'completed' ? '#065F46' : req.status === 'reviewed' ? '#1E40AF' : '#92400E',
                          }}
                        >
                          <option value="pending">Pending</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="completed">Completed</option>
                        </select>
                        <button onClick={() => deleteRequest(req._id)} style={{ padding: '6px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, background: '#FEE2E2', color: '#991B1B', border: 'none', cursor: 'pointer' }}>Delete</button>
                      </div>
                    </div>

                    <div style={{ background: '#F9FAFB', padding: '16px', borderRadius: '12px', marginBottom: '12px' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#6B7280', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' }}>Request Details</div>
                      <p style={{ margin: 0, fontSize: '0.9rem', color: '#374151', lineHeight: 1.5 }}>{req.productDetails}</p>
                    </div>

                    {req.specialRequests && (
                      <div style={{ background: '#FFFBEB', padding: '12px 16px', borderRadius: '12px', border: '1px solid #FEF3C7' }}>
                        <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#92400E', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '4px' }}>Special Requests</div>
                        <p style={{ margin: 0, fontSize: '0.9rem', color: '#92400E' }}>{req.specialRequests}</p>
                      </div>
                    )}
                    
                    <div style={{ fontSize: '0.75rem', color: '#9CA3AF', marginTop: '12px' }}>
                      Submitted on {new Date(req.createdAt).toLocaleString()}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'creations' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '24px', alignItems: 'start' }}>
          <div style={{ background: '#fff', padding: '24px', borderRadius: '24px', border: '1px solid #F3F4F6' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '16px' }}>Add New Creation</h3>
            <form onSubmit={handleAddCreation} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Product Image</label>
                {creationForm.image ? (
                  <div style={{ position: 'relative', width: '100%', height: '180px', borderRadius: '12px', overflow: 'hidden' }}>
                    <img src={creationForm.image} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <button type="button" onClick={() => setCreationForm({...creationForm, image: ''})} style={{ position: 'absolute', top: 8, right: 8, background: '#fff', border: 'none', borderRadius: '50%', width: 28, height: 28, cursor: 'pointer', color: '#EF4444' }}>×</button>
                  </div>
                ) : (
                  <div onClick={() => fileInputRef.current?.click()} style={{ background: '#F9FAFB', border: '2px dashed #E5E7EB', borderRadius: '12px', height: '180px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#6B7280', fontSize: '0.9rem', fontWeight: 500 }}>
                    {uploading ? 'Uploading...' : 'Click to Upload Image'}
                    <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" style={{ display: 'none' }} />
                  </div>
                )}
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Product Name</label>
                <input 
                  type="text" 
                  value={creationForm.productName}
                  onChange={e => setCreationForm({...creationForm, productName: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #D1D5DB', outline: 'none' }} 
                  placeholder="e.g. Teddy Bear"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>Customer Feedback/Reaction</label>
                <input 
                  type="text" 
                  value={creationForm.customerFeedback}
                  onChange={e => setCreationForm({...creationForm, customerFeedback: e.target.value})}
                  required
                  style={{ width: '100%', padding: '10px 14px', borderRadius: '8px', border: '1px solid #D1D5DB', outline: 'none' }} 
                  placeholder="e.g. They absolutely loved it!"
                />
              </div>

              <button type="submit" style={{ width: '100%', padding: '12px', background: '#1A0A05', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' }}>
                Add Creation
              </button>
            </form>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '16px' }}>
            {creations.map(c => (
              <div key={c._id} style={{ background: '#fff', borderRadius: '16px', border: '1px solid #F3F4F6', overflow: 'hidden', position: 'relative' }}>
                <img src={c.image} style={{ width: '100%', height: '180px', objectFit: 'cover' }} alt={c.productName} />
                <div style={{ padding: '12px' }}>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1rem', fontWeight: 700 }}>{c.productName}</h4>
                  <p style={{ margin: 0, fontSize: '0.85rem', color: '#6B7280', fontStyle: 'italic' }}>"{c.customerFeedback}"</p>
                </div>
                <button onClick={() => deleteCreation(c._id)} style={{ position: 'absolute', top: 8, right: 8, background: '#fff', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', color: '#EF4444', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
            {creations.length === 0 && (
              <div style={{ gridColumn: '1 / -1', padding: '40px', textAlign: 'center', color: '#9CA3AF', background: '#F9FAFB', borderRadius: '16px', border: '1px dashed #E5E7EB' }}>
                No previous creations added yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Image Zoom Modal */}
      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImage(null)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 9999,
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px',
              cursor: 'zoom-out'
            }}
          >
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              src={zoomedImage}
              alt="Zoomed"
              style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', borderRadius: '16px' }}
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </AdminLayout>
  );
}
