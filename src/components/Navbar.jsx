import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Heart, ShoppingBag, ShoppingCart, User, Menu, X, Package } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useWishlist } from '../context/WishlistContext'

const LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/products' },
  { label: 'Keychains', to: '/products?category=keychains' },
  { label: 'Soft Toys', to: '/products?category=soft-toys' },
  { label: 'Flowers', to: '/products?category=flowers' },
]

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [navHidden, setNavHidden] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [searchQ, setSearchQ] = useState('')
  const { itemCount } = useCart()
  const { items: wishItems } = useWishlist()
  const { isCustomerAuth } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const fullPath = location.pathname + location.search
  const accountPath = isCustomerAuth ? '/profile' : '/login'

  const isActive = (to) => {
    if (to === '/') return location.pathname === '/'
    if (to.includes('?')) return fullPath === to || fullPath.startsWith(to)
    if (to === '/products') return location.pathname === '/products' && !location.search.includes('category=')
    return location.pathname === to
  }

  useEffect(() => {
    let lastScrollY = window.scrollY

    const handler = () => {
      const currentScrollY = window.scrollY
      setScrolled(currentScrollY > 10)
      
      // Hide top navbar section when scrolling down, show when scrolling up
      if (currentScrollY > 70 && currentScrollY > lastScrollY) {
        setNavHidden(true)
        document.body.classList.add('nav-hidden')
      } else if (currentScrollY < lastScrollY) {
        setNavHidden(false)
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

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname, location.search])

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQ.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQ.trim())}`)
      setSearchOpen(false)
      setSearchQ('')
    }
  }

  // Prevent hiding when mobile menu or search is open
  const isHidden = navHidden && !mobileOpen && !searchOpen

  return (
    <>
      <nav className="navbar-shell" style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        transition: 'background 0.35s, box-shadow 0.35s, border-color 0.35s, transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        transform: isHidden ? 'translateY(-70px)' : 'translateY(0)',
        background: scrolled ? 'rgba(255,255,255,0.98)' : '#fff',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        boxShadow: scrolled ? '0 4px 24px rgba(122,92,78,0.06)' : '0 1px 0 rgba(248,200,220,0.3)',
      }}>
        <div className="page-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: '70px', gap: '12px', width: '100%', minWidth: 0, padding: '0 1rem' }}>

          {/* Logo */}
          <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', flexShrink: 0 }}>
            <img
              src="/navlogo.png"
              alt="SoftToi"
              style={{ height: '48px', width: 'auto', objectFit: 'contain', display: 'block' }}
            />
          </Link>

          {/* Desktop Links (Hidden on Mobile) */}
          <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '4px', flex: 1, justifyContent: 'center' }}>
            {LINKS.map(l => (
              <Link key={l.to} to={l.to} style={{
                padding: '8px 16px', fontSize: '0.875rem', fontWeight: 600,
                color: isActive(l.to) ? '#C44569' : '#7A5C4E',
                textDecoration: 'none', transition: 'all 0.2s',
                borderBottom: isActive(l.to) ? '2px solid #C44569' : '2px solid transparent',
                whiteSpace: 'nowrap',
              }}
                onMouseEnter={e => e.currentTarget.style.color = '#C44569'}
                onMouseLeave={e => e.currentTarget.style.color = isActive(l.to) ? '#C44569' : '#7A5C4E'}
              >
                {l.label}
              </Link>
            ))}
          </div>

          {/* Right Icons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0, marginRight: '-4px' }}>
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
            <div className="hide-mobile" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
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

            <button
              onClick={() => setMobileOpen(v => !v)}
              className="mobile-flex"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                width: '36px', height: '36px', alignItems: 'center', justifyContent: 'center',
                borderRadius: '10px', color: '#7A5C4E',
              }}
            >
              {mobileOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Extra Rows (Hidden on Desktop) */}
        <div className="mobile-block mobile-extra-rows">
          {/* Mobile Links Row (Scrollable) */}
          <div className="mobile-links-container" style={{
            display: 'flex', overflowX: 'auto', WebkitOverflowScrolling: 'touch', justifyContent: 'space-between',
            padding: '0 0.5rem', scrollbarWidth: 'none', msOverflowStyle: 'none', borderBottom: '1px solid rgba(248,200,220,0.2)'
          }}>
            {LINKS.map(l => (
              <Link key={l.to} to={l.to} style={{
                padding: '12px 12px', fontSize: '0.85rem', fontWeight: 600,
                color: isActive(l.to) ? '#C44569' : '#7A5C4E',
                textDecoration: 'none', whiteSpace: 'nowrap',
                borderBottom: isActive(l.to) ? '2px solid #C44569' : '2px solid transparent',
              }}>
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Mobile Hamburger Menu Dropdown */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{
                background: 'rgba(255,255,255,0.98)', backdropFilter: 'blur(16px)',
                borderTop: '1px solid rgba(248,200,220,0.3)',
                padding: '16px',
                position: 'absolute', top: '70px', left: 0, right: 0,
                boxShadow: '0 10px 24px rgba(122,92,78,0.1)'
              }}
              className="mobile-block"
            >
              {LINKS.map(l => (
                <Link key={l.to} to={l.to} style={{
                  display: 'block', padding: '12px 16px', borderRadius: '12px',
                  fontSize: '0.9375rem', fontWeight: 500, color: '#7A5C4E',
                  textDecoration: 'none', marginBottom: '4px',
                  background: location.pathname === l.to ? 'rgba(248,200,220,0.2)' : 'transparent',
                }}>
                  {l.label}
                </Link>
              ))}

              <div style={{ borderTop: '1px solid rgba(248,200,220,0.4)', margin: '12px 0 8px' }}></div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <Link to={accountPath} style={{ minWidth: 0, textDecoration: 'none' }}>
                  <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '12px 14px' }}>
                    <User size={16} /> {isCustomerAuth ? 'Profile' : 'Login'}
                  </button>
                </Link>
                <Link to="/orders" style={{ minWidth: 0, textDecoration: 'none' }}>
                  <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '12px 14px' }}>
                    <Package size={16} /> My Orders
                  </button>
                </Link>
                <Link to="/cart" style={{ minWidth: 0, textDecoration: 'none' }}>
                  <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '12px 14px' }}>
                    <ShoppingBag size={16} /> Cart {itemCount > 0 ? `(${itemCount})` : ''}
                  </button>
                </Link>
                <Link to="/wishlist" style={{ minWidth: 0, textDecoration: 'none' }}>
                  <button className="btn-secondary" style={{ width: '100%', justifyContent: 'center', padding: '12px 14px' }}>
                    <Heart size={16} /> Wishlist {wishItems.length > 0 ? `(${wishItems.length})` : ''}
                  </button>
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
                  value={searchQ}
                  onChange={e => setSearchQ(e.target.value)}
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
          /* On mobile, pad for logo row + links row */
          main > div { padding-top: 108px !important; }
        }
      `}</style>
    </>
  )
}

function IconBtn({ children, onClick, label, as = 'button' }) {
  const style = {
    width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center',
    borderRadius: '100px', color: '#7A5C4E', transition: 'all 0.2s', position: 'relative',
    cursor: 'pointer', background: 'transparent', border: 'none',
  }
  if (as === 'div') return (
    <div className="icon-btn" style={style} aria-label={label}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,200,220,0.2)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >{children}</div>
  )
  return (
    <button className="icon-btn" style={style} onClick={onClick} aria-label={label}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(248,200,220,0.2)'}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >{children}</button>
  )
}

function Badge({ count, animate }) {
  return (
    <motion.div
      key={count}
      initial={animate ? { scale: 1.4 } : {}}
      animate={{ scale: 1 }}
      style={{
        position: 'absolute', top: '-4px', right: '-4px',
        background: '#C44569',
        color: '#fff', borderRadius: '50%',
        width: '18px', height: '18px', fontSize: '0.65rem', fontWeight: 800,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        border: '2px solid #fff', lineHeight: 1,
      }}
    >
      {count >= 10 ? '9+' : count}
    </motion.div>
  )
}
