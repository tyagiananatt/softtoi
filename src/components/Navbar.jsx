import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Heart, ShoppingBag, User, Menu, X, Package } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Keychains', to: '/products?category=keychains' },
  { label: 'Soft Toys', to: '/products?category=soft-toys' },
  { label: 'Flowers', to: '/products?category=flowers' },
  { label: 'Custom Orders', to: '/custom-order' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [isHidden, setIsHidden] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const { itemCount } = useCart()
  const { items: wishItems } = useWishlist()
  const { isCustomerAuth, isAuth } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  
  const fullPath = location.pathname + location.search
  const accountPath = isCustomerAuth ? '/profile' : (isAuth ? '/admin' : '/login')

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/'
    if (to.includes('?')) return fullPath === to || fullPath.startsWith(to)
    if (to === '/products') return location.pathname === '/products' && !location.search.includes('category=')
    return location.pathname === to
  }

  // Handle scroll for glass effect & mobile collapse
  useEffect(() => {
    let lastScrollY = window.scrollY
    const handler = () => {
      const currentScrollY = window.scrollY
      setScrolled(currentScrollY > 10)
      
      if (window.innerWidth <= 768 && currentScrollY > lastScrollY && currentScrollY > 110) {
        setIsHidden(true)
        document.body.classList.add('nav-hidden')
      } else {
        setIsHidden(false)
        document.body.classList.remove('nav-hidden')
      }
      lastScrollY = currentScrollY
    }
    window.addEventListener('scroll', handler, { passive: true })
    return () => {
      window.removeEventListener('scroll', handler)
      document.body.classList.remove('nav-hidden')
    }
  }, [])

  // Close menus on navigation
  useEffect(() => {
    setMobileOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQ.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQ.trim())}`)
      setSearchOpen(false)
      setSearchQ('')
    }
  }

  // Ensure body scroll is managed when menu is open
  useEffect(() => {
    if (mobileOpen || searchOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => { document.body.style.overflow = 'unset' }
  }, [mobileOpen, searchOpen])

  return (
    <>
      <nav 
        style={{
          position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
          background: (scrolled || mobileOpen) ? 'rgba(255,255,255,0.98)' : '#fff',
          backdropFilter: (scrolled || mobileOpen) ? 'blur(20px)' : 'none',
          boxShadow: (scrolled || mobileOpen) ? '0 4px 24px rgba(122,92,78,0.06)' : '0 1px 0 rgba(248,200,220,0.3)',
          transition: 'transform 0.3s cubic-bezier(0.3, 0, 0.2, 1), background 0.3s ease, box-shadow 0.3s ease',
          transform: (isHidden && !mobileOpen) ? 'translateY(-70px)' : 'translateY(0)',
        }}
      >
        {/* Main Header Bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '70px', padding: '0 1rem', maxWidth: '1200px', margin: '0 auto' }}>
          
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', zIndex: 1001 }}>
            <img src="/navlogo.png" alt="SoftToi" style={{ height: '48px', width: 'auto', objectFit: 'contain' }} />
          </Link>

          {/* Desktop Links */}
          <div className="hide-mobile" style={{ display: 'flex', gap: '8px', flex: 1, justifyContent: 'center' }}>
            {LINKS.map(l => (
              <Link key={l.to} to={l.to} style={{
                padding: '8px 16px', fontSize: '0.9rem', fontWeight: 600,
                color: isActive(l.to) ? '#C44569' : '#7A5C4E',
                textDecoration: 'none', borderBottom: isActive(l.to) ? '2px solid #C44569' : '2px solid transparent',
                transition: 'all 0.2s'
              }}>
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right Action Icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', zIndex: 1001 }}>
            <IconBtn label="Search" onClick={() => setSearchOpen(true)}>
              <Search size={22} />
            </IconBtn>

            <Link to="/cart" style={{ position: 'relative', textDecoration: 'none' }}>
              <IconBtn label="Cart" as="div">
                <ShoppingBag size={22} />
                {itemCount > 0 && <Badge count={itemCount} animate />}
              </IconBtn>
            </Link>

            {/* Desktop Only Icons */}
            <div className="hide-mobile" style={{ display: 'flex', gap: '8px' }}>
              <Link to="/wishlist" style={{ position: 'relative', textDecoration: 'none' }}>
                <IconBtn label="Wishlist" as="div">
                  <Heart size={22} />
                  {wishItems.length > 0 && <Badge count={wishItems.length} />}
                </IconBtn>
              </Link>
              <Link to={accountPath} style={{ textDecoration: 'none' }}>
                <IconBtn label="Profile" as="div">
                  <User size={22} />
                </IconBtn>
              </Link>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              className="mobile-flex"
              onClick={() => setMobileOpen(!mobileOpen)}
              style={{
                background: mobileOpen ? 'rgba(248,200,220,0.2)' : 'transparent', 
                border: 'none', width: '40px', height: '40px', borderRadius: '12px',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: mobileOpen ? '#C44569' : '#7A5C4E', cursor: 'pointer', transition: 'all 0.2s'
              }}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Horizontal Links (Only show when dropdown is NOT open) */}
        {!mobileOpen && (
          <div className="mobile-block" style={{ borderTop: '1px solid rgba(248,200,220,0.2)' }}>
            <div className="mobile-links-container" style={{
              display: 'flex', overflowX: 'auto', WebkitOverflowScrolling: 'touch',
              padding: '0 0.5rem', scrollbarWidth: 'none', msOverflowStyle: 'none'
            }}>
              {LINKS.map(l => (
                <Link key={l.to} to={l.to} style={{
                  padding: '12px 14px', fontSize: '0.85rem', fontWeight: 600,
                  color: isActive(l.to) ? '#C44569' : '#7A5C4E',
                  textDecoration: 'none', whiteSpace: 'nowrap',
                  borderBottom: isActive(l.to) ? '2px solid #C44569' : '2px solid transparent',
                }}>
                  {l.label}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Compact Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{
                position: 'absolute', top: '70px', left: 0, right: 0,
                background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(16px)',
                borderTop: '1px solid rgba(248,200,220,0.3)',
                borderBottom: '1px solid rgba(248,200,220,0.3)',
                padding: '16px', boxShadow: '0 20px 40px rgba(122,92,78,0.15)',
                zIndex: 999, maxHeight: 'calc(100vh - 70px)', overflowY: 'auto'
              }}
              className="mobile-block"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                {LINKS.map(l => (
                  <Link
                    key={l.to} to={l.to}
                    onClick={() => setMobileOpen(false)}
                    style={{
                      display: 'block', padding: '14px 16px', borderRadius: '12px',
                      fontSize: '1rem', fontWeight: isActive(l.to) ? 700 : 500,
                      color: isActive(l.to) ? '#C44569' : '#7A5C4E',
                      background: isActive(l.to) ? 'rgba(248,200,220,0.15)' : 'transparent',
                      textDecoration: 'none'
                    }}
                  >
                    {l.label}
                  </Link>
                ))}
              </div>

              <div style={{ borderTop: '1px dashed rgba(248,200,220,0.5)', margin: '16px 0' }}></div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <Link to={accountPath} onClick={() => setMobileOpen(false)} className="btn-secondary" style={{ padding: '12px', justifyContent: 'center' }}>
                  <User size={18} style={{ marginRight: '6px' }} /> {isCustomerAuth ? 'Profile' : (isAuth ? 'Admin' : 'Login')}
                </Link>
                <Link to="/orders" onClick={() => setMobileOpen(false)} className="btn-secondary" style={{ padding: '12px', justifyContent: 'center' }}>
                  <Package size={18} style={{ marginRight: '6px' }} /> Orders
                </Link>
                <Link to="/cart" onClick={() => setMobileOpen(false)} className="btn-secondary" style={{ padding: '12px', justifyContent: 'center' }}>
                  <ShoppingBag size={18} style={{ marginRight: '6px' }} /> Cart {itemCount > 0 && `(${itemCount})`}
                </Link>
                <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="btn-secondary" style={{ padding: '12px', justifyContent: 'center' }}>
                  <Heart size={18} style={{ marginRight: '6px' }} /> Wishlist {wishItems.length > 0 && `(${wishItems.length})`}
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Desktop Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSearchOpen(false)}
            style={{
              position: 'fixed', inset: 0, zIndex: 2000,
              background: 'rgba(122,92,78,0.4)', backdropFilter: 'blur(4px)',
              display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: '20vh',
            }}
          >
            <motion.div
              initial={{ scale: 0.95, y: -10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.95, y: -10 }}
              onClick={e => e.stopPropagation()}
              style={{ width: '100%', maxWidth: '560px', padding: '0 16px' }}
            >
              <form onSubmit={handleSearch} style={{
                background: '#fff', borderRadius: '16px', padding: '8px',
                display: 'flex', alignItems: 'center', gap: '8px',
                boxShadow: '0 20px 60px rgba(122,92,78,0.2)',
              }}>
                <Search size={20} color="#C4A696" style={{ marginLeft: '12px', flexShrink: 0 }} />
                <input
                  autoFocus
                  value={searchQ} onChange={e => setSearchQ(e.target.value)}
                  placeholder="Search keychains, soft toys, flowers..."
                  style={{
                    flex: 1, border: 'none', outline: 'none', fontSize: '1rem',
                    color: '#7A5C4E', background: 'transparent', padding: '10px 0',
                    fontFamily: 'inherit',
                  }}
                />
                <button type="submit" className="btn-primary" style={{ padding: '10px 20px' }}>Search</button>
                <button type="button" onClick={() => setSearchOpen(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9E7B6C', padding: '8px', borderRadius: '8px' }}>
                  <X size={20} />
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        .mobile-links-container::-webkit-scrollbar { display: none; }
        .mobile-flex { display: none !important; }
        .mobile-block { display: none !important; }
        
        @media (max-width: 768px) { 
          .hide-mobile { display: none !important; } 
          .mobile-flex { display: flex !important; }
          .mobile-block { display: block !important; }
          /* Padding for the fixed header */
          main { padding-top: 110px; }
        }
      `}</style>
    </>
  )
}

function IconBtn({ children, onClick, label, as = 'button' }) {
  const style = {
    width: '38px', height: '38px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '12px', color: '#7A5C4E', transition: 'all 0.2s', position: 'relative',
    cursor: 'pointer', background: 'transparent', border: 'none',
  }
  const hoverProps = {
    onMouseEnter: e => e.currentTarget.style.background = 'rgba(248,200,220,0.2)',
    onMouseLeave: e => e.currentTarget.style.background = 'transparent'
  }
  
  if (as === 'div') return <div className="icon-btn" style={style} aria-label={label} {...hoverProps}>{children}</div>
  return <button className="icon-btn" style={style} onClick={onClick} aria-label={label} {...hoverProps}>{children}</button>
}

function Badge({ count, animate }) {
  return (
    <motion.div
      key={count}
      initial={animate ? { scale: 1.4 } : {}} animate={{ scale: 1 }}
      style={{
        position: 'absolute', top: '-2px', right: '-2px',
        background: '#C44569', color: '#fff', borderRadius: '50%',
        width: '18px', height: '18px', fontSize: '0.65rem', fontWeight: 800,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '2px solid #fff', lineHeight: 1,
      }}
    >
      {count >= 10 ? '9+' : count}
    </motion.div>
  )
}
