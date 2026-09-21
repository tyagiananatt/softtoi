import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, X, ChevronDown, Filter } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import ProductCard from '../components/ProductCard'
import LoadingQuote from '../components/LoadingQuote'
import api, { formatCategory } from '../utils/api'

const SORTS = [
  { label: 'Featured', value: 'featured' },
  { label: 'Price: Low → High', value: 'price-asc' },
  { label: 'Price: High → Low', value: 'price-desc' },
  { label: 'Top Rated', value: 'rating' },
  { label: 'Newest', value: 'newest' },
]

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState(searchParams.get('search') || '')
  const [category, setCategory] = useState(searchParams.get('category') || 'all')
  const [sort, setSort] = useState('featured')
  const [showSortMenu, setShowSortMenu] = useState(false)
  const [showMobileFilters, setShowMobileFilters] = useState(false)

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data)).catch(() => {})
  }, [])

  useEffect(() => {
    setSearch(searchParams.get('search') || '')
    setCategory(searchParams.get('category') || 'all')
  }, [searchParams.toString()])

  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (category !== 'all') params.set('category', category)
    if (search) params.set('search', search)
    if (sort !== 'featured') params.set('sort', sort)
    api.get(`/products?${params}`)
      .then(res => { setProducts(res.data); setError(null) })
      .catch(err => setError(err.response?.data?.message || err.message || 'Failed to load products'))
      .finally(() => setLoading(false))
  }, [category, search, sort])

  const clearFilters = () => {
    setSearch(''); setCategory('all'); setSort('featured'); setSearchParams({})
  }

  const hasFilters = search || category !== 'all' || sort !== 'featured'
  const allCats = [{ name: 'All', slug: 'all' }, ...categories]
  const activeSortLabel = SORTS.find(s => s.value === sort)?.label || 'Featured'

  return (
    <div className="products-page-wrap" style={{ minHeight: '100vh', background: '#FFF6EC' }}>

      {/* ── FILTER BAR ── */}
      <div className="filter-bar" style={{
        position: 'sticky', zIndex: 100,
        background: 'rgba(255,246,236,0.97)', backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(238,214,196,0.5)',
      }}>
        {/* Desktop UI */}
        <div className="filter-desktop hide-on-mobile page-container" style={{ flexDirection: 'column', gap: '10px', padding: '12px 1.5rem' }}>
          {/* Row 1: Search + Sort */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <Search size={15} color="#C4A696" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search handmade gifts..." className="form-input" style={{ paddingLeft: '38px', paddingRight: search ? '36px' : '12px', height: '40px', fontSize: '0.85rem' }} />
              {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#C4A696', display: 'flex' }}><X size={14} /></button>}
            </div>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <button onClick={() => setShowSortMenu(v => !v)} style={{ height: '40px', padding: '0 14px', borderRadius: '50px', border: sort !== 'featured' ? '1.5px solid #E8A0B8' : '1.5px solid #EED6C4', background: sort !== 'featured' ? 'linear-gradient(135deg,#F8C8DC33,#EED6C433)' : '#fff', color: '#7A5C4E', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', whiteSpace: 'nowrap' }}>{activeSortLabel} <ChevronDown size={13} /></button>
              {showSortMenu && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setShowSortMenu(false)} />
                  <div style={{ position: 'absolute', right: 0, top: 'calc(100% + 6px)', zIndex: 20, background: '#fff', borderRadius: '14px', padding: '6px', boxShadow: '0 8px 32px rgba(122,92,78,0.14)', border: '1px solid rgba(238,214,196,0.6)', minWidth: '180px' }}>
                    {SORTS.map(s => <button key={s.value} onClick={() => { setSort(s.value); setShowSortMenu(false) }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 14px', border: 'none', borderRadius: '10px', background: sort === s.value ? 'linear-gradient(135deg,#F8C8DC55,#EED6C455)' : 'transparent', color: sort === s.value ? '#C44569' : '#7A5C4E', fontWeight: sort === s.value ? 700 : 500, fontSize: '0.85rem', cursor: 'pointer' }}>{s.label}</button>)}
                  </div>
                </>
              )}
            </div>
          </div>
          {/* Row 2: Category pills */}
          <div style={{ display: 'flex', gap: '7px', overflowX: 'auto', paddingBottom: '2px', scrollbarWidth: 'none' }}>
            {allCats.map(c => <button key={c.slug} onClick={() => setCategory(c.slug)} style={{ flexShrink: 0, padding: '6px 14px', borderRadius: '50px', fontSize: '0.78rem', fontWeight: 600, border: category === c.slug ? 'none' : '1.5px solid #EED6C4', background: category === c.slug ? 'linear-gradient(135deg, #C44569, #E8607B)' : '#fff', color: category === c.slug ? '#fff' : '#9E7B6C', cursor: 'pointer', transition: 'all 0.18s', boxShadow: category === c.slug ? '0 4px 12px rgba(196,69,105,0.25)' : 'none', whiteSpace: 'nowrap' }}>{c.name}</button>)}
          </div>
          {/* Active filter chips */}
          {hasFilters && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
              <span style={{ fontSize: '0.72rem', color: '#C4A696', fontWeight: 600 }}>Filters:</span>
              {search && <FilterTag label={`"${search}"`} onRemove={() => setSearch('')} />}
              {category !== 'all' && <FilterTag label={formatCategory(category)} onRemove={() => setCategory('all')} />}
              {sort !== 'featured' && <FilterTag label={activeSortLabel} onRemove={() => setSort('featured')} />}
              <button onClick={clearFilters} style={{ fontSize: '0.72rem', color: '#C44569', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, padding: '3px 8px' }}>Clear all</button>
            </div>
          )}
        </div>

        {/* Mobile UI */}
        <div className="filter-mobile show-on-mobile" style={{ flexDirection: 'column' }}>
          <div style={{ padding: '16px 16px', borderBottom: '1px solid rgba(238,214,196,0.5)' }}>
            <div style={{ position: 'relative' }}>
              <Search size={15} color="#C4A696" style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }} />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search handmade gifts..." className="form-input" style={{ paddingLeft: '38px', paddingRight: search ? '36px' : '12px', height: '44px', fontSize: '0.9rem', width: '100%', borderRadius: '12px' }} />
              {search && <button onClick={() => setSearch('')} style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#C4A696', display: 'flex' }}><X size={14} /></button>}
            </div>
          </div>
          <div style={{ display: 'flex', height: '44px', position: 'relative' }}>
            <button onClick={() => setShowSortMenu(v => !v)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: '#fff', border: 'none', borderRight: '1px solid rgba(238,214,196,0.5)', fontWeight: 600, color: '#7A5C4E', fontSize: '0.85rem', cursor: 'pointer' }}>
              <SlidersHorizontal size={14} /> Sort
            </button>
            <button onClick={() => setShowMobileFilters(v => !v)} style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', background: '#fff', border: 'none', fontWeight: 600, color: '#7A5C4E', fontSize: '0.85rem', cursor: 'pointer' }}>
              <Filter size={14} /> Filter
            </button>

            <AnimatePresence>
              {showSortMenu && (
                <>
                  <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setShowSortMenu(false)} />
                  <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} style={{ position: 'absolute', left: '12px', top: 'calc(100% + 6px)', zIndex: 20, background: '#fff', borderRadius: '14px', padding: '6px', boxShadow: '0 8px 32px rgba(122,92,78,0.14)', border: '1px solid rgba(238,214,196,0.6)', minWidth: '180px' }}>
                    {SORTS.map(s => <button key={s.value} onClick={() => { setSort(s.value); setShowSortMenu(false) }} style={{ display: 'block', width: '100%', textAlign: 'left', padding: '9px 14px', border: 'none', borderRadius: '10px', background: sort === s.value ? 'linear-gradient(135deg,#F8C8DC55,#EED6C455)' : 'transparent', color: sort === s.value ? '#C44569' : '#7A5C4E', fontWeight: sort === s.value ? 700 : 500, fontSize: '0.85rem', cursor: 'pointer' }}>{s.label}</button>)}
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence>
            {showMobileFilters && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', background: '#fff', borderTop: '1px solid rgba(238,214,196,0.5)' }}>
                <div style={{ padding: '16px 12px' }}>
                  <p style={{ fontSize: '0.75rem', fontWeight: 700, color: '#9E7B6C', marginBottom: '10px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Categories</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {allCats.map(c => <button key={c.slug} onClick={() => setCategory(c.slug)} style={{ padding: '6px 14px', borderRadius: '50px', fontSize: '0.78rem', fontWeight: 600, border: category === c.slug ? 'none' : '1.5px solid #EED6C4', background: category === c.slug ? 'linear-gradient(135deg, #C44569, #E8607B)' : '#fff', color: category === c.slug ? '#fff' : '#9E7B6C', cursor: 'pointer', transition: 'all 0.18s' }}>{c.name}</button>)}
                  </div>
                  {hasFilters && (
                    <div style={{ marginTop: '16px', display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      {search && <FilterTag label={`"${search}"`} onRemove={() => setSearch('')} />}
                      {category !== 'all' && <FilterTag label={formatCategory(category)} onRemove={() => setCategory('all')} />}
                      <button onClick={clearFilters} style={{ fontSize: '0.75rem', color: '#C44569', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700, padding: '3px 8px' }}>Clear all filters</button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* ── PRODUCT GRID ── */}
      <div className="page-container" style={{ padding: '24px 1.5rem 48px' }}>
        {/* Result count */}
        {!loading && !error && (
          <p style={{ fontSize: '0.8rem', color: '#C4A696', marginBottom: '16px', fontWeight: 500 }}>
            {products.length} {products.length === 1 ? 'product' : 'products'} found
          </p>
        )}

        {loading ? (
          <div>
            <LoadingQuote style={{ marginBottom: '20px' }} />
            <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
              {[...Array(12)].map((_, i) => (
                <div key={i} style={{ background: '#fff', borderRadius: '22px', border: '1px solid rgba(196,69,105,0.08)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div className="skeleton" style={{ width: '100%', paddingTop: '100%', borderRadius: 0 }} />
                  <div style={{ padding: '16px 18px 18px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <div className="skeleton" style={{ width: '35%', height: '14px', borderRadius: '50px', marginBottom: '12px' }} />
                    <div className="skeleton" style={{ width: '85%', height: '18px', borderRadius: '4px', marginBottom: '6px' }} />
                    <div className="skeleton" style={{ width: '55%', height: '18px', borderRadius: '4px', marginBottom: '24px' }} />
                    <div className="skeleton" style={{ width: '30%', height: '22px', borderRadius: '4px', marginBottom: '12px', marginTop: 'auto' }} />
                    <div style={{ display: 'flex', gap: '7px' }}>
                      <div className="skeleton" style={{ flex: 1, height: '36px', borderRadius: '50px' }} />
                      <div className="skeleton" style={{ flex: 1, height: '36px', borderRadius: '50px' }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#9E7B6C' }}>
            <SlidersHorizontal size={48} color="#E8A0B8" style={{ margin: '0 auto 16px', display: 'block' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#C44569', marginBottom: '8px' }}>Could not load products</h3>
            <p style={{ marginBottom: '20px', fontSize: '0.875rem' }}>{error}</p>
            <button className="btn-primary" onClick={() => { setError(null); setLoading(true); api.get('/products').then(r => setProducts(r.data)).catch(e => setError(e.message)).finally(() => setLoading(false)) }}>Try Again</button>
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#9E7B6C' }}>
            <SlidersHorizontal size={48} color="#E8A0B8" style={{ margin: '0 auto 16px', display: 'block' }} />
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#7A5C4E', marginBottom: '8px' }}>No products found</h3>
            <p style={{ marginBottom: '20px' }}>Try adjusting your search or filters.</p>
            <button className="btn-primary" onClick={clearFilters}>Clear Filters</button>
          </div>
        ) : (
          <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
            {products.map((p, i) => <ProductCard key={p._id} product={p} index={i} />)}
          </div>
        )}
      </div>

      {/* ── BOTTOM TEXT STRIP ── */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(248,200,220,0.18), rgba(238,214,196,0.22))',
        borderTop: '1px solid rgba(238,214,196,0.4)',
        padding: '40px 0',
      }}>
        <div className="page-container" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '8px' }}>
          <div className="section-label">Our Products</div>
          <h2 style={{ fontSize: 'clamp(1.3rem, 3vw, 1.9rem)', fontWeight: 900, color: '#7A5C4E', margin: 0, lineHeight: 1.3 }}>
            Handmade Keychains, Soft Toys, Flowers & more.
          </h2>
          <p style={{ color: '#9E7B6C', fontSize: '0.9rem', margin: 0 }}>
            {products.length} unique products — handcrafted with love, delivered to your door.
          </p>
        </div>
      </div>

      <style>{`
        .products-page-wrap { padding-top: 0; }
        .filter-bar { 
          top: 70px; 
          transition: top 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        body.nav-hidden .filter-bar {
          top: 0px;
        }
        .hide-on-mobile { display: flex; }
        .show-on-mobile { display: none; }
        
        @media (max-width: 768px) {
          .products-page-wrap { padding-top: 0; }
          .filter-bar { 
            top: 108px; 
            transition: top 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          }
          body.nav-hidden .filter-bar { 
            top: 0;
            transform: translateY(-100%);
          }
          .hide-on-mobile { display: none !important; }
          .show-on-mobile { display: flex !important; }
          .products-grid {
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 10px !important;
          }
          .page-container { padding-left: 10px !important; padding-right: 10px !important; }
        }
        div::-webkit-scrollbar { display: none; }
      `}</style>
    </div>
  )
}

function FilterTag({ label, onRemove }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: '5px',
      background: 'rgba(196,69,105,0.08)', border: '1px solid rgba(196,69,105,0.2)',
      padding: '3px 10px', borderRadius: '50px', fontSize: '0.72rem', color: '#C44569', fontWeight: 600,
    }}>
      {label}
      <button onClick={onRemove} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', color: '#E8A0B8', display: 'flex' }}>
        <X size={11} />
      </button>
    </div>
  )
}
