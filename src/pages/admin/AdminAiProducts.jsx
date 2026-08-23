import { useState, useEffect } from 'react'
import { Plus, Edit2, Trash2, Check, Image as Img, Sparkles, Loader2 } from 'lucide-react'
import { AdminLayout } from './Dashboard'
import { useToast } from '../../context/ToastContext'
import api, { adminRequestConfig } from '../../utils/api'

export default function AdminAiProducts() {
  const [stagedProducts, setStagedProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [actionLoading, setActionLoading] = useState(null) // ID of product being published/deleted

  const [imageUrls, setImageUrls] = useState([])
  const [currentUrl, setCurrentUrl] = useState('')
  const [price, setPrice] = useState('')
  const [apiKeyIndex, setApiKeyIndex] = useState('1')

  const [editingId, setEditingId] = useState(null)
  const [editForm, setEditForm] = useState({})

  const { addToast } = useToast()

  const fetchStaged = () => {
    setLoading(true)
    api.get('/admin/ai/staged', adminRequestConfig)
      .then(r => setStagedProducts(r.data))
      .catch(err => addToast(err.response?.data?.message || 'Failed to load staged products', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchStaged() }, [])

  const handleGenerate = async (e) => {
    e.preventDefault()
    
    let urlsToSubmit = [...imageUrls]
    if (currentUrl) {
      urlsToSubmit.push(currentUrl)
    }

    if (urlsToSubmit.length === 0) {
      addToast('At least one Image URL is required', 'error')
      return
    }
    
    setGenerating(true)
    try {
      await api.post('/admin/ai/generate', {
        imageUrls: urlsToSubmit,
        price: Number(price),
        apiKeyIndex
      }, adminRequestConfig)
      addToast('Product generated successfully!', 'success')
      setImageUrls([])
      setCurrentUrl('')
      setPrice('')
      fetchStaged()
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate product', 'error')
    } finally {
      setGenerating(false)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this generated product?')) return
    setActionLoading(id)
    try {
      await api.delete(`/admin/ai/staged/${id}`, adminRequestConfig)
      addToast('Deleted successfully', 'success')
      fetchStaged()
    } catch (err) {
      addToast('Failed to delete', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handlePublish = async (id) => {
    setActionLoading(id)
    try {
      await api.post(`/admin/ai/staged/${id}/publish`, {}, adminRequestConfig)
      addToast('Published to live store!', 'success')
      fetchStaged()
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to publish', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const startEdit = (p) => {
    setEditingId(p._id)
    setEditForm({ 
      name: p.name, 
      price: p.price, 
      originalPrice: p.originalPrice || '',
      description: p.description, 
      category: p.category,
      imagesText: (p.images || []).join('\n')
    })
  }

  const saveEdit = async (id) => {
    setActionLoading(id)
    try {
      const payload = { ...editForm }
      if (payload.imagesText !== undefined) {
        payload.images = payload.imagesText.split('\n').map(u => u.trim()).filter(Boolean)
        delete payload.imagesText
      }
      await api.put(`/admin/ai/staged/${id}`, payload, adminRequestConfig)
      addToast('Updated staged product', 'success')
      setEditingId(null)
      fetchStaged()
    } catch (err) {
      addToast('Failed to update', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <AdminLayout title="AI Product Generator">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px' }}>
        {/* Generator Form */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid rgba(248,200,220,0.4)' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Sparkles size={20} color="#E8A0B8" /> Generate New Product
          </h2>
          <form onSubmit={handleGenerate} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-end' }}>
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#9E7B6C' }}>Product Image URLs</label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input 
                  type="url" 
                  value={currentUrl} 
                  onChange={e => setCurrentUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  style={{ flex: 1, padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #EED6C4', fontSize: '0.875rem' }}
                />
                <button 
                  type="button" 
                  onClick={() => {
                    if (currentUrl) {
                      setImageUrls([...imageUrls, currentUrl]);
                      setCurrentUrl('');
                    }
                  }}
                  style={{ padding: '10px 16px', borderRadius: '10px', background: '#F8C8DC', color: '#7A5C4E', border: 'none', fontWeight: 600, cursor: 'pointer' }}
                >
                  <Plus size={18} />
                </button>
              </div>
              {imageUrls.length > 0 && (
                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                  {imageUrls.map((url, i) => (
                    <div key={i} style={{ position: 'relative', width: '50px', height: '50px', borderRadius: '6px', overflow: 'hidden', border: '1px solid #EED6C4' }}>
                      <img src={url} alt="thumbnail" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <button 
                        type="button" 
                        onClick={() => setImageUrls(imageUrls.filter((_, index) => index !== i))}
                        style={{ position: 'absolute', top: 2, right: 2, background: 'rgba(255,0,0,0.7)', color: 'white', border: 'none', borderRadius: '50%', width: '16px', height: '16px', fontSize: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                      >×</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div style={{ flex: '1 1 150px' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#9E7B6C', marginBottom: '6px' }}>Price (₹) - Optional</label>
              <input 
                type="number" 
                value={price} 
                onChange={e => setPrice(e.target.value)}
                placeholder="Optional"
                min="0"
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #EED6C4', fontSize: '0.875rem' }}
              />
            </div>
            <div style={{ flex: '1 1 150px' }}>
              <label style={{ display: 'block', fontSize: '0.8125rem', fontWeight: 600, color: '#9E7B6C', marginBottom: '6px' }}>Gemini API Key</label>
              <select 
                value={apiKeyIndex} 
                onChange={e => setApiKeyIndex(e.target.value)}
                style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: '1.5px solid #EED6C4', fontSize: '0.875rem', backgroundColor: '#fff' }}
              >
                <option value="1">Key 1</option>
                <option value="2">Key 2</option>
                <option value="3">Key 3</option>
                <option value="4">Key 4</option>
              </select>
            </div>
            <button 
              type="submit" 
              disabled={generating}
              style={{ padding: '10px 24px', borderRadius: '10px', background: '#7A5C4E', color: '#fff', border: 'none', fontWeight: 600, fontSize: '0.875rem', cursor: generating ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '8px', opacity: generating ? 0.7 : 1 }}
            >
              {generating ? <><Loader2 size={16} className="spin" /> Generating...</> : <><Sparkles size={16} /> Generate</>}
            </button>
          </form>
        </div>

        {/* Staged Products List */}
        <div style={{ background: '#fff', padding: '24px', borderRadius: '16px', border: '1px solid rgba(248,200,220,0.4)' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '16px' }}>Pending AI Products ({stagedProducts.length})</h2>
          
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#9E7B6C' }}>Loading...</div>
          ) : stagedProducts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: '#9E7B6C', background: '#FFF6EC', borderRadius: '10px' }}>
              No pending products. Generate one above!
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '20px' }}>
              {stagedProducts.map(p => (
                <div key={p._id} style={{ border: '1px solid #EED6C4', borderRadius: '12px', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: '200px', width: '100%', position: 'relative', background: '#f5f5f5' }}>
                    <img src={p.image} alt="Product" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    {p.badge && (
                      <span style={{ position: 'absolute', top: 10, right: 10, background: '#E8A0B8', color: '#fff', padding: '4px 8px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 700 }}>{p.badge}</span>
                    )}
                  </div>
                  
                  <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {editingId === p._id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <input type="text" value={editForm.name} onChange={e => setEditForm({...editForm, name: e.target.value})} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ddd' }} />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <input type="number" placeholder="Selling Price" value={editForm.price} onChange={e => setEditForm({...editForm, price: e.target.value})} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid #ddd' }} />
                          <input type="number" placeholder="Original Price (Strikethrough)" value={editForm.originalPrice} onChange={e => setEditForm({...editForm, originalPrice: e.target.value})} style={{ flex: 1, padding: '6px', borderRadius: '6px', border: '1px solid #ddd' }} />
                        </div>
                        <input type="text" placeholder="Category Slug" value={editForm.category} onChange={e => setEditForm({...editForm, category: e.target.value})} style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ddd' }} />
                        <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} rows="3" style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ddd' }} />
                        <textarea placeholder="Extra Image URLs (one per line)" value={editForm.imagesText} onChange={e => setEditForm({...editForm, imagesText: e.target.value})} rows="3" style={{ width: '100%', padding: '6px', borderRadius: '6px', border: '1px solid #ddd' }} />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button onClick={() => saveEdit(p._id)} disabled={actionLoading === p._id} style={{ flex: 1, padding: '6px', background: '#4CAF50', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Save</button>
                          <button onClick={() => setEditingId(null)} style={{ flex: 1, padding: '6px', background: '#f44336', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#7A5C4E', margin: '0 0 4px 0' }}>{p.name}</h3>
                          <div style={{ fontSize: '0.75rem', color: '#E8A0B8', fontWeight: 600 }}>Category: {p.category}</div>
                        </div>
                        <div style={{ fontSize: '1.125rem', fontWeight: 800, color: '#7A5C4E' }}>
                          ₹{p.price} {p.originalPrice && <span style={{ textDecoration: 'line-through', color: '#9E7B6C', fontSize: '0.875rem', marginLeft: '4px', fontWeight: 500 }}>₹{p.originalPrice}</span>}
                        </div>
                        <p style={{ fontSize: '0.8125rem', color: '#666', margin: 0, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.description}</p>
                        
                        <div style={{ marginTop: 'auto', display: 'flex', gap: '8px', paddingTop: '12px' }}>
                          <button onClick={() => handlePublish(p._id)} disabled={actionLoading === p._id} style={{ flex: 1, padding: '8px', background: '#7A5C4E', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', cursor: 'pointer' }}>
                            {actionLoading === p._id ? <Loader2 size={14} className="spin" /> : <><Check size={14} /> Final Add</>}
                          </button>
                          <button onClick={() => startEdit(p)} disabled={actionLoading === p._id} style={{ padding: '8px', background: '#F8C8DC', color: '#7A5C4E', border: 'none', borderRadius: '8px', cursor: 'pointer' }} title="Edit"><Edit2 size={14} /></button>
                          <button onClick={() => handleDelete(p._id)} disabled={actionLoading === p._id} style={{ padding: '8px', background: '#FFF0F5', color: '#f44336', border: 'none', borderRadius: '8px', cursor: 'pointer' }} title="Delete"><Trash2 size={14} /></button>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
