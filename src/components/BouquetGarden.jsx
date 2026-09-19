import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Heart, ArrowRight } from 'lucide-react'

const STYLES = `
  :root {
    --surface-color: #ffffff;
    --curve: 40;
    --primary-color: #6A515E;
    --accent-color: #e56c80;
  }

  .bq-section {
    position: relative;
    padding: 60px 20px 80px;
    background: linear-gradient(180deg, #FFEFF5 0%, #FFF6EC 50%, #FFEFF5 100%);
  }

  .bq-grid-container {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12px;
    width: 100%;
    max-width: 1280px;
    margin: 0 auto;
    padding: 0 16px;
    margin-bottom: 40px;
    align-items: start;
  }
  @media (max-width: 600px) {
    .bq-grid-container {
      grid-template-columns: repeat(3, 1fr);
      gap: 6px;
      padding: 0 8px;
    }
    .bq-card:nth-child(n+7) {
      display: none;
    }
  }

  .bq-card {
    position: relative;
    display: flex;
    flex-direction: column;
    border-radius: calc(var(--curve) * 1px);
    overflow: hidden;
    text-decoration: none;
    box-shadow: 0 10px 28px rgba(106, 81, 94, 0.12);
    background-color: var(--surface-color);
    cursor: pointer;
  }

  .bq-card__image {      
    width: 100%;
    aspect-ratio: 1 / 1;
    height: auto;
    object-fit: cover;
    display: block;
    transition: transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1), aspect-ratio 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .bq-card__image:hover {
    aspect-ratio: 4 / 5;
    transform: scale(1.03);
  }

  .bq-card__overlay {
    position: relative;
    z-index: 1;      
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    margin-top: -40px;
  }

  .bq-card__header {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1em;
    padding: 1em 1.25em 0.6em;
    border-radius: calc(var(--curve) * 1px) 0 0 0;    
    background-color: var(--surface-color);
    transform: translateY(0);
    transition: .25s ease-in-out;
  }

  .bq-card__arc {
    width: 80px;
    height: 80px;
    position: absolute;
    bottom: 100%;
    right: 0;      
    z-index: 1;
  }

  .bq-card__arc path {
    fill: var(--surface-color);
  }

  .bq-card__header-text {
    flex: 1;
    min-width: 0;
  }

  .bq-card__title {
    font-size: 0.95em;
    font-weight: 700;
    margin: 0 0 0.15em;
    color: var(--primary-color);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .bq-card__price {
    font-size: 1.05em;
    font-weight: 700;
    color: var(--accent-color);
    display: block;
  }

  .bq-card__cart-btn {
    flex-shrink: 0;
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: #fef8f8;
    border: 1px solid #fae7eb;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--primary-color);
    cursor: pointer;
    transition: background-color 0.2s ease, color 0.2s ease;
  }

  .bq-card__cart-btn:hover {
    background-color: var(--primary-color);
    color: #fff;
  }

  .bq-card__description {
    max-height: 0;
    opacity: 0;
    margin: 0;
    padding: 0 1.25em;
    color: #9d8590;
    font-size: 0.8rem;
    line-height: 1.4;
    overflow: hidden;
    transition: max-height 0.25s ease-in-out, opacity 0.2s ease-in-out, padding 0.25s ease-in-out;
  }



  .bq-card__actions {
    padding: 0 1.25em 1em;
  }

  .bq-card__buy-btn {
    width: 100%;
    padding: 0.65em 1em;
    border: none;
    border-radius: calc((var(--curve) - 20) * 1px);
    background-color: #eb677d;
    color: #ffffff;
    font-size: 0.9em;
    font-weight: 600;
    font-family: inherit;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color 0.2s ease;
  }

  .bq-card__buy-btn:hover {
    background-color: #d15569;
  }

  @media (max-width: 600px) {
    .bq-card { border-radius: 14px; }
    .bq-card__image { aspect-ratio: 3 / 4; }
    .bq-card__overlay { margin-top: -18px; }
    .bq-card__header { padding: 8px 4px 2px; gap: 2px; border-radius: 14px 0 0 0; }
    .bq-card__arc { width: 24px; height: 24px; }
    .bq-card__title { font-size: 0.45rem; margin-bottom: 1px; }
    .bq-card__price { font-size: 0.55rem; }
    .bq-card__cart-btn { width: 18px; height: 18px; }
    .bq-card__cart-btn svg { width: 9px; height: 9px; }
    .bq-card__actions { padding: 0 6px 8px; }
    .bq-card__buy-btn { font-size: 0.4rem; padding: 4px 0; border-radius: 8px; }
    .bq-card__description { font-size: 0.35rem; padding: 0 4px; }
  }
`;

function injectStyles() {
  let tag = document.getElementById('bq-styles')
  if (!tag) {
    tag = document.createElement('style')
    tag.id = 'bq-styles'
    document.head.appendChild(tag)
  }
  tag.textContent = STYLES
}

function ProductCard({ product }) {
  const navigate = useNavigate()
  const { addToCart } = useCart()
  const { isCustomerAuth } = useAuth()
  const { addToast } = useToast()

  const handleBuy = (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!isCustomerAuth) { addToast('Please log in first', 'info'); navigate('/login'); return }
    navigate('/checkout', { state: { directBuy: { ...product, quantity: 1 } } })
  }

  const handleAddToCart = (e) => {
    e.stopPropagation()
    e.preventDefault()
    if (!isCustomerAuth) { addToast('Please log in first', 'info'); navigate('/login'); return }
    addToCart(product, 1)
    addToast('Added to cart', 'success')
  }

  const imgSrc = product.imageUrl || product.image || ''
  const description = product.description || 'Premium handmade finish.'

  return (
    <div className="bq-card" onClick={() => window.location.href = `/products/${product._id}`}>
      {/* Main Product Image */}
      <img src={imgSrc} className="bq-card__image" alt={product.name || "Product Image"} />

      {/* Overlay Section (Visible by Default) */}
      <div className="bq-card__overlay">
        <div className="bq-card__header">
          {/* Exact Original SVG Arc */}
          <svg className="bq-card__arc" xmlns="http://www.w3.org/2000/svg">
            <path d="M 40 80 c 22 0 40 -22 40 -40 v 40 Z" />
          </svg>

          {/* Title & Price */}
          <div className="bq-card__header-text">
            <h3 className="bq-card__title">{product.name}</h3>
            <span className="bq-card__price">₹{product.price}</span>
          </div>

          {/* Cart Icon */}
          <button className="bq-card__cart-btn" aria-label="Add to cart" title="Add to cart" onClick={handleAddToCart}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="9" cy="21" r="1"></circle>
              <circle cx="20" cy="21" r="1"></circle>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
            </svg>
          </button>
        </div>

        {/* Description slides open on hover */}
        <p className="bq-card__description">
          {description.length > 80 ? description.slice(0, 80) + '...' : description}
        </p>

        {/* Buy Button (Always visible without hover) */}
        <div className="bq-card__actions">
          <button className="bq-card__buy-btn" onClick={handleBuy}>Buy Now</button>
        </div>
      </div>
    </div>
  )
}

export default function BouquetGarden({ products = [] }) {
  const [displayProducts, setDisplayProducts] = useState([])

  useEffect(() => { injectStyles() }, [])

  useEffect(() => {
    if (products.length > 0) {
      // Shuffle products to change on visit/refresh
      const shuffled = [...products].sort(() => 0.5 - Math.random())
      setDisplayProducts(shuffled.slice(0, 8)) // 8 cards (2 rows of 4)
    }
  }, [products])

  if (products.length === 0) return null

  return (
    <section className="bq-section">
      {/* Header */}
      <div style={{ position: 'relative', zIndex: 5, display: 'flex', flexDirection: 'column', marginBottom: 'clamp(24px, 4vw, 48px)', padding: '0 clamp(16px, 4vw, 24px)', maxWidth: '1280px', margin: '0 auto 40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: '8px' }}>
          <h2 style={{ fontSize: 'clamp(1.2rem, 4.5vw, 2rem)', fontWeight: 700, color: '#4a3033', margin: 0, fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}>
            Handmade Blooms
          </h2>
          <Link to="/products?category=flowers" style={{ textDecoration: 'none', flexShrink: 0 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#eb677d', fontSize: 'clamp(0.75rem, 3vw, 0.9rem)', fontWeight: 600, whiteSpace: 'nowrap' }}>
              View All <ArrowRight size={14} />
            </span>
          </Link>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
          <div style={{ width: '40px', height: '3px', backgroundColor: '#eb677d', borderRadius: '4px' }} />
          <Heart fill="#eb677d" color="#eb677d" size={12} />
        </div>
      </div>

      <div className="bq-grid-container">
        {displayProducts.map((p, idx) => (
          <ProductCard key={idx} product={p} />
        ))}
      </div>

      {/* View All Button at bottom */}
      <div style={{ textAlign: 'center', marginTop: 60, position: 'relative', zIndex: 5 }}>
        <Link to="/products?category=flowers" style={{ textDecoration: 'none' }}>
          <button
            style={{ display: 'inline-flex', alignItems: 'center', gap: 12, background: 'linear-gradient(135deg,#7A5C4E,#5A4438)', color: '#fff', fontWeight: 700, fontSize: '1rem', letterSpacing: '0.05em', padding: '18px 44px', borderRadius: 50, border: 'none', cursor: 'pointer', boxShadow: '0 10px 30px rgba(122,92,78,0.4)', transition: 'all 0.4s cubic-bezier(0.34,1.56,0.64,1)' }}
            onMouseEnter={e => { e.currentTarget.style.background = 'linear-gradient(135deg,#E8A0B8,#C44569)'; e.currentTarget.style.transform = 'translateY(-3px) scale(1.04)' }}
            onMouseLeave={e => { e.currentTarget.style.background = 'linear-gradient(135deg,#7A5C4E,#5A4438)'; e.currentTarget.style.transform = 'none' }}
          >
            <span>Discover All Bouquets</span>
            <span style={{ width: 26, height: 26, background: 'rgba(255,255,255,0.2)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"><path d="M5 12h14M12 5l7 7-7 7" /></svg>
            </span>
          </button>
        </Link>
      </div>
    </section>
  )
}