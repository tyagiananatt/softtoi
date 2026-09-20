import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion'
import { Sparkles, ShoppingBag, BookOpen, Gift, Truck, Shield, Star, ArrowRight, Heart, Zap, Instagram, RefreshCw, Headset, ShieldCheck } from 'lucide-react'
import AnimatedSection from '../components/AnimatedSection'
import ProductCard from '../components/ProductCard'
import CategoryCard from '../components/CategoryCard'
import LoadingQuote from '../components/LoadingQuote'
import KeychainCarousel from '../components/KeychainCarousel'
import BouquetGarden from '../components/BouquetGarden'
import AdCarousel from '../components/AdCarousel'
import api from '../utils/api'
import HeroSlider from './HeroSlider'

const FEATURES = [
  {
    icon: Truck, title: 'Free Shipping', desc: 'on orders above ₹499',
    color: '#fef0f2', iconColor: '#ee677f',
  },
  {
    icon: ShieldCheck, title: 'Secure Payment', desc: '100% secure payments',
    color: '#fef0f2', iconColor: '#ee677f',
  },
  {
    icon: RefreshCw, title: 'Easy Returns', desc: 'Hassle-free returns',
    color: '#fef0f2', iconColor: '#ee677f',
  },
  {
    icon: Headset, title: 'Support 24/7', desc: "We're here to help",
    color: '#fef0f2', iconColor: '#ee677f',
  },
]

const TESTIMONIALS = [
  {
    text: 'The rose keychain I ordered was absolutely stunning. The craftsmanship is beyond what I expected. It arrived perfectly packaged — looked like a luxury gift!',
    name: 'Priya Sharma', role: 'Verified Customer', stars: 5,
  },
  {
    text: "My daughter absolutely loves the teddy bear. The quality is incredible and it's so soft! Will definitely be ordering again for every occasion.",
    name: 'Neha Gupta', role: 'Verified Customer', stars: 5,
  },
  {
    text: 'Ordered the cherry blossom branch for my office and everyone keeps asking where I got it. So unique and beautifully made. Totally worth every rupee!',
    name: 'Anjali Patel', role: 'Verified Customer', stars: 5,
  },
]

// ─── Add / remove URLs here — everything else adapts automatically ────────────
/*
const INSTA_POST_URLS = [
  'https://www.instagram.com/p/DXm13kbko2L/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
  'https://www.instagram.com/p/DXmziThEl3e/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
  'https://www.instagram.com/p/DXbD1G0kvbV/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
  'https://www.instagram.com/reel/DXU41OHkuBJ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
  'https://www.instagram.com/reel/DWR5QOCErjO/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
  'https://www.instagram.com/p/DXm13kbko2L/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
]
*/
// Particle data — generated once
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  size: 4 + Math.random() * 10,
  x: Math.random() * 500,
  y: Math.random() * 500,
  dur: 3 + Math.random() * 5,
  delay: Math.random() * 3,
  color: ['#F8C8DC', '#C44569', '#E8A0B8', '#EED6C4', '#FDDDE6'][i % 5],
  orbitRadius: 140 + Math.random() * 120,
  orbitSpeed: (2 + Math.random() * 4) * (Math.random() > 0.5 ? 1 : -1),
  orbitOffset: (Math.PI * 2 * i) / 18,
}))

// ─── Logo Showcase ────────────────────────────────────────────────────────────
function LogoShowcase() {
  const containerRef = useRef(null)
  const mouseX = useMotionValue(0)
  const mouseY = useMotionValue(0)
  const [hovered, setHovered] = useState(false)
  const [ripples, setRipples] = useState([])

  const springX = useSpring(mouseX, { stiffness: 60, damping: 18 })
  const springY = useSpring(mouseY, { stiffness: 60, damping: 18 })

  const rotateX = useTransform(springY, [-200, 200], [18, -18])
  const rotateY = useTransform(springX, [-200, 200], [-18, 18])
  const glowX = useTransform(springX, [-200, 200], [30, 70])
  const glowY = useTransform(springY, [-200, 200], [30, 70])

  const handleMouseMove = useCallback((e) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2
    mouseX.set(e.clientX - cx)
    mouseY.set(e.clientY - cy)
  }, [mouseX, mouseY])

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0)
    mouseY.set(0)
    setHovered(false)
  }, [mouseX, mouseY])

  const handleClick = useCallback((e) => {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    const id = Date.now()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    setRipples(r => [...r, { id, x, y }])
    setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 900)
  }, [])

  return (
    <motion.div
      ref={containerRef}
      className="hide-mobile"
      initial={{ opacity: 0, scale: 0.88, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        position: 'relative', height: '540px', display: 'flex',
        alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', perspective: '800px',
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '500px', height: '500px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(248,200,220,0.5) 0%, rgba(196,69,105,0.12) 45%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ scale: [1.05, 0.95, 1.05], opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '420px', height: '420px', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(238,214,196,0.4) 0%, transparent 65%)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '440px', height: '440px', borderRadius: '50%',
          border: '1.5px dashed rgba(196,69,105,0.22)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '360px', height: '360px', borderRadius: '50%',
          border: '1px dashed rgba(248,200,220,0.45)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '50%', left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '520px', height: '520px', borderRadius: '50%',
          border: '1px dashed rgba(196,69,105,0.1)',
          pointerEvents: 'none',
        }}
      />

      {PARTICLES.slice(0, 8).map((p) => (
        <motion.div
          key={p.id}
          animate={{ rotate: 360 }}
          transition={{
            duration: Math.abs(p.orbitSpeed) * 4, repeat: Infinity,
            ease: 'linear', direction: p.orbitSpeed > 0 ? 'normal' : 'reverse',
          }}
          style={{
            position: 'absolute', top: '50%', left: '50%',
            width: `${p.orbitRadius * 2}px`, height: `${p.orbitRadius * 2}px`,
            marginTop: `-${p.orbitRadius}px`, marginLeft: `-${p.orbitRadius}px`,
            borderRadius: '50%', pointerEvents: 'none', zIndex: 2,
          }}
        >
          <motion.div
            animate={{ scale: [0.8, 1.4, 0.8], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: p.dur, repeat: Infinity, delay: p.delay }}
            style={{
              position: 'absolute',
              top: `${50 + 49 * Math.sin(p.orbitOffset)}%`,
              left: `${50 + 49 * Math.cos(p.orbitOffset)}%`,
              width: p.size, height: p.size, borderRadius: '50%',
              background: `radial-gradient(circle, ${p.color}, rgba(196,69,105,0.3))`,
              boxShadow: `0 0 ${p.size * 2}px ${p.color}`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </motion.div>
      ))}

      {PARTICLES.slice(8).map(p => (
        <motion.div
          key={p.id}
          animate={{
            x: [0, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 60, 0],
            y: [0, (Math.random() - 0.5) * 80, (Math.random() - 0.5) * 60, 0],
            scale: [1, 1.6, 0.8, 1],
            opacity: [0.2, 0.9, 0.4, 0.2],
          }}
          transition={{ duration: p.dur * 1.4, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
          style={{
            position: 'absolute',
            left: p.x, top: p.y,
            width: p.size * 0.7, height: p.size * 0.7, borderRadius: '50%',
            background: p.color,
            pointerEvents: 'none', zIndex: 1,
          }}
        />
      ))}

      <motion.div
        style={{
          position: 'absolute', top: '50%', left: '50%',
          width: '300px', height: '300px', borderRadius: '50%',
          background: useTransform(
            [glowX, glowY],
            ([gx, gy]) => `radial-gradient(circle at ${gx}% ${gy}%, rgba(248,180,210,0.55) 0%, transparent 70%)`
          ),
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none', zIndex: 3,
        }}
      />

      <motion.div
        style={{
          position: 'relative', zIndex: 5,
          rotateX, rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{ scale: 1.06 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      >
        <motion.div
          animate={{
            opacity: hovered ? [0.7, 1, 0.7] : [0.4, 0.65, 0.4],
            scale: hovered ? [1, 1.08, 1] : [1, 1.04, 1],
          }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute', inset: '-24px', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(248,180,210,0.6) 0%, rgba(196,69,105,0.18) 55%, transparent 75%)',
            filter: 'blur(18px)',
            pointerEvents: 'none',
          }}
        />
        <motion.img
          src="/logo.jpeg"
          alt="SoftToi"
          animate={hovered
            ? { filter: ['brightness(1) saturate(1.1)', 'brightness(1.08) saturate(1.3)', 'brightness(1) saturate(1.1)'] }
            : { filter: 'brightness(1) saturate(1)' }
          }
          transition={{ duration: 1.8, repeat: hovered ? Infinity : 0 }}
          style={{
            width: '380px', height: '380px', objectFit: 'contain', borderRadius: '50%',
            boxShadow: '0 32px 80px rgba(196,69,105,0.28), 0 12px 32px rgba(61,35,20,0.14), 0 0 0 2px rgba(248,200,220,0.4)',
            display: 'block',
          }}
        />
      </motion.div>

      <AnimatePresence>
        {ripples.map(rp => (
          <motion.div
            key={rp.id}
            initial={{ width: 0, height: 0, opacity: 0.7, x: rp.x, y: rp.y }}
            animate={{ width: 320, height: 320, opacity: 0, x: rp.x - 160, y: rp.y - 160 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            style={{
              position: 'absolute', borderRadius: '50%',
              border: '2px solid rgba(196,69,105,0.5)',
              pointerEvents: 'none', zIndex: 20,
            }}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  )
}

// ─── New Arrivals Slider ──────────────────────────────────────────────────────
const SLIDE_WIDTH = 230
const SLIDE_GAP = 16

function NewArrivalsSlider({ products, arrowsPosition = 'bottom' }) {
  const [current, setCurrent] = useState(0)
  const [dragging, setDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)
  const [dragDelta, setDragDelta] = useState(0)
  const timerRef = useRef(null)
  const total = products.length

  const resetTimer = useCallback(() => {
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => setCurrent(c => (c + 1) % total), 3200)
  }, [total])

  useEffect(() => {
    if (total > 0) resetTimer()
    return () => clearInterval(timerRef.current)
  }, [total, resetTimer])

  const goTo = (idx) => { setCurrent((idx + total) % total); resetTimer() }

  const onDragStart = (clientX) => { setDragging(true); setDragStart(clientX); setDragDelta(0) }
  const onDragMove = (clientX) => { if (dragging) setDragDelta(clientX - dragStart) }
  const onDragEnd = () => {
    if (Math.abs(dragDelta) > 60) goTo(dragDelta < 0 ? current + 1 : current - 1)
    setDragging(false)
    setDragDelta(0)
  }

  if (!total) return null

  return (
    <div style={arrowsPosition === 'sides' ? { position: 'relative', width: '100%', maxWidth: '1200px', margin: '0 auto', overflow: 'visible' } : { overflow: 'hidden' }}>

      {arrowsPosition === 'sides' && (
        <>
          {/* LEFT ARROW */}
          <motion.button
            whileHover={{ scale: 1.1, boxShadow: '0 6px 16px rgba(196,69,105,0.2)' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => goTo(current - 1)}
            style={{
              position: 'absolute', left: '20px', top: '190px', transform: 'translateY(-50%)',
              zIndex: 30, width: 44, height: 44, borderRadius: '50%',
              background: '#fff', color: '#eb677d', border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(196,69,105,0.1)', cursor: 'pointer',
              fontSize: '1.2rem', fontWeight: 'bold'
            }}
          >
            &lt;
          </motion.button>

          {/* RIGHT ARROW */}
          <motion.button
            whileHover={{ scale: 1.1, boxShadow: '0 6px 16px rgba(196,69,105,0.2)' }}
            whileTap={{ scale: 0.9 }}
            onClick={() => goTo(current + 1)}
            style={{
              position: 'absolute', right: '20px', top: '190px', transform: 'translateY(-50%)',
              zIndex: 30, width: 44, height: 44, borderRadius: '50%',
              background: '#fff', color: '#eb677d', border: 'none',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(196,69,105,0.1)', cursor: 'pointer',
              fontSize: '1.2rem', fontWeight: 'bold'
            }}
          >
            &gt;
          </motion.button>
        </>
      )}

      <div
        style={{
          position: 'relative', display: 'flex', justifyContent: 'center',
          alignItems: 'center', height: '380px',
          cursor: dragging ? 'grabbing' : 'grab', userSelect: 'none',
        }}
        onMouseDown={e => onDragStart(e.clientX)}
        onMouseMove={e => onDragMove(e.clientX)}
        onMouseUp={onDragEnd}
        onMouseLeave={onDragEnd}
        onTouchStart={e => onDragStart(e.touches[0].clientX)}
        onTouchMove={e => onDragMove(e.touches[0].clientX)}
        onTouchEnd={onDragEnd}
      >
        {products.map((product, idx) => {
          const offset = ((idx - current + total) % total)
          const pos = offset <= total / 2 ? offset : offset - total
          const isCenter = pos === 0
          const isAdjacent = Math.abs(pos) === 1
          const isVisible = Math.abs(pos) <= 2
          if (!isVisible) return null
          const x = pos * (SLIDE_WIDTH + SLIDE_GAP) + dragDelta
          const scale = isCenter ? 1 : isAdjacent ? 0.88 : 0.76
          const zIndex = isCenter ? 10 : isAdjacent ? 5 : 1
          const opacity = isCenter ? 1 : isAdjacent ? 0.75 : 0.4

          return (
            <motion.div
              key={product._id}
              animate={{ x, scale, opacity, y: isCenter ? -8 : 0 }}
              transition={{ type: 'spring', stiffness: 120, damping: 20, mass: 0.8 }}
              style={{
                willChange: 'transform, opacity',
                position: 'absolute', width: SLIDE_WIDTH, zIndex,
                borderRadius: '24px', overflow: 'hidden', background: '#fff',
                boxShadow: isCenter
                  ? '0 24px 64px rgba(196,69,105,0.22), 0 8px 24px rgba(61,35,20,0.1)'
                  : '0 8px 24px rgba(61,35,20,0.08)',
                border: isCenter
                  ? '2px solid rgba(196,69,105,0.18)'
                  : '1.5px solid rgba(196,69,105,0.07)',
                cursor: isCenter ? 'default' : 'pointer',
              }}
              onClick={() => !isCenter && goTo(idx)}
            >
              <div style={{ position: 'relative', height: '200px', overflow: 'hidden', background: '#fff5f8' }}>
                <motion.img
                  src={product.imageUrl || product.images?.[0] || product.image}
                  alt={product.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                  whileHover={isCenter ? { scale: 1.06 } : {}}
                  transition={{ duration: 0.4 }}
                />
                <motion.div
                  animate={{ opacity: isCenter ? 1 : 0, scale: isCenter ? 1 : 0.7 }}
                  style={{
                    position: 'absolute', top: 16, left: 0,
                    background: 'linear-gradient(135deg, #C44569, #E8607B)',
                    color: '#fff', fontSize: '0.6rem', fontWeight: 800,
                    letterSpacing: '0.12em', textTransform: 'uppercase',
                    padding: '5px 18px 5px 12px',
                    clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)',
                    filter: 'drop-shadow(0 4px 6px rgba(196,69,105,0.4))',
                  }}
                >
                  ✦ {product.badge || 'New'}
                </motion.div>
                <motion.div
                  animate={{ opacity: isCenter ? 1 : 0 }}
                  style={{
                    position: 'absolute', top: 14, right: 14,
                    width: 36, height: 36, borderRadius: '50%',
                    background: 'rgba(255,255,255,0.9)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(61,35,20,0.12)',
                  }}
                >
                  <Heart size={16} color="#C44569" />
                </motion.div>
              </div>
              <div style={{ padding: '18px 20px 20px' }}>
                <div style={{
                  fontWeight: 700, color: '#1A0A05', fontSize: '1rem',
                  marginBottom: '8px', lineHeight: 1.3,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>
                  {product.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{
                    fontSize: '1.15rem', fontWeight: 900,
                    background: 'linear-gradient(135deg, #C44569, #D4956B)',
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
                  }}>
                    ₹{product.price}
                  </span>
                  <motion.div whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }} style={{ display: 'inline-block' }}>
                    <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
                      <button style={{
                        background: 'linear-gradient(135deg, #C44569, #E8607B)',
                        color: '#fff', border: 'none', borderRadius: '50px',
                        padding: '8px 18px', fontSize: '0.78rem', fontWeight: 700,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px',
                        boxShadow: '0 4px 14px rgba(196,69,105,0.35)',
                      }}>
                        <ShoppingBag size={13} /> View
                      </button>
                    </Link>
                  </motion.div>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '28px' }}>
        {products.map((_, idx) => (
          <motion.button
            key={idx}
            onClick={() => goTo(idx)}
            animate={{
              width: idx === current ? 28 : 8,
              background: idx === current ? '#eb677d' : 'rgba(235,103,125,0.25)',
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            style={{ height: 8, borderRadius: 50, border: 'none', cursor: 'pointer', padding: 0 }}
          />
        ))}
      </div>

    </div>
  )
}

// ─── Static 5-Card Slider (Center Focused, Matches Image) ────────────────────
function StaticFiveCardSlider({ products }) {
  const [current, setCurrent] = useState(0)
  const total = products.length

  const goTo = (idx) => setCurrent((idx + total) % total)
  const next = () => goTo(current + 1)
  const prev = () => goTo(current - 1)

  if (!total) return null

  const getLeft = (pos) => {
    if (pos === 0) return '50%'
    if (pos === -1) return '30%'
    if (pos === -2) return '10%'
    if (pos === 1) return '70%'
    if (pos === 2) return '90%'
    if (pos < -2) return '-10%'
    return '110%'
  }

  const renderCardContent = (product) => (
    <>
      <div className="new-arr-img" style={{ position: 'relative', aspectRatio: '1/1', overflow: 'hidden', background: '#fff5f8' }}>
        <img src={product.imageUrl || product.images?.[0] || product.image} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        <div style={{ position: 'absolute', top: '5%', left: 0, background: 'linear-gradient(135deg, #C44569, #E8607B)', color: '#fff', fontSize: 'clamp(0.35rem, 1vw, 0.6rem)', fontWeight: 800, padding: 'clamp(2px, 0.5vw, 4px) clamp(4px, 1vw, 10px)', clipPath: 'polygon(0 0, calc(100% - 10px) 0, 100% 50%, calc(100% - 10px) 100%, 0 100%)' }}>✦ {product.badge || 'New'}</div>
        <div style={{ position: 'absolute', top: '5%', right: '5%', width: 'clamp(14px, 3vw, 28px)', height: 'clamp(14px, 3vw, 28px)', borderRadius: '50%', background: 'rgba(255,255,255,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Heart size={12} color="#C44569" style={{ width: 'clamp(8px, 1.5vw, 12px)' }} /></div>
      </div>
      <div className="new-arr-footer" style={{ padding: 'clamp(4px, 1vw, 10px) clamp(4px, 1.2vw, 12px) clamp(4px, 1.4vw, 14px)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0 }}>
        <div style={{ fontWeight: 700, color: '#1A0A05', fontSize: 'clamp(0.45rem, 1.2vw, 0.9rem)', marginBottom: 'clamp(2px, 0.8vw, 8px)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{product.name}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 'clamp(0.5rem, 1.5vw, 1.05rem)', fontWeight: 900, background: 'linear-gradient(135deg, #C44569, #D4956B)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>₹{product.price}</span>
          <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
            <button style={{ background: 'linear-gradient(135deg, #C44569, #E8607B)', color: '#fff', border: 'none', borderRadius: '50px', padding: 'clamp(2px, 0.5vw, 4px) clamp(4px, 1vw, 12px)', fontSize: 'clamp(0.4rem, 1vw, 0.7rem)', fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '2px' }}><ShoppingBag style={{ width: 'clamp(6px, 1vw, 10px)' }} /> View</button>
          </Link>
        </div>
      </div>
    </>
  )

  return (
    <div style={{ position: 'relative', width: '100%' }}>
      <style>
        {`
          @media (max-width: 600px) {
            .new-arr-footer { padding: 4px 6px 6px !important; }
            .new-arr-footer > div:first-child { margin-bottom: 2px !important; font-size: 0.45rem !important; }
            .new-arr-footer span { font-size: 0.5rem !important; }
            .new-arr-footer button { padding: 3px 8px !important; font-size: 0.45rem !important; }
            .explore-btn { padding: 8px 16px !important; font-size: 0.6rem !important; }
          }
        `}
      </style>
      {/* Dummy element for responsive height */}
      <div style={{ visibility: 'hidden', display: 'flex', width: '100%', pointerEvents: 'none' }}>
        <div style={{ width: '18%' }}>
          {renderCardContent(products[0])}
        </div>
      </div>
      <motion.button
        initial={{ y: '-50%' }}
        whileHover={{ scale: 1.1, y: '-50%' }}
        whileTap={{ scale: 0.9, y: '-50%' }}
        onClick={prev}
        style={{ position: 'absolute', left: '-40px', top: '50%', zIndex: 20, width: 44, height: 44, borderRadius: '50%', border: 'none', background: '#fff', color: '#eb677d', boxShadow: '0 4px 12px rgba(196,69,105,0.2)', cursor: 'pointer', fontSize: '1.4rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >❮</motion.button>

      <div style={{ position: 'absolute', inset: 0 }}>
        {products.map((product, idx) => {
          const offset = ((idx - current + total) % total)
          const pos = offset <= total / 2 ? offset : offset - total
          const isVisible = Math.abs(pos) <= 2

          const isCenter = pos === 0

          return (
            <motion.div
              key={product._id}
              initial={false}
              animate={{
                left: getLeft(pos),
                x: '-50%',
                scale: isCenter ? 1.12 : 1,
                zIndex: isCenter ? 10 : isVisible ? 5 : 1,
                opacity: isVisible ? (isCenter ? 1 : 0.8) : 0
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 24 }}
              style={{
                position: 'absolute',
                top: 0,
                width: '18%',
                height: '100%',
                borderRadius: '16px', overflow: 'hidden', background: '#fff',
                boxShadow: isCenter ? '0 12px 32px rgba(196,69,105,0.15)' : '0 4px 16px rgba(196,69,105,0.06)',
                border: '1px solid rgba(196,69,105,0.08)',
                display: 'flex', flexDirection: 'column'
              }}
            >
              {renderCardContent(product)}
            </motion.div>
          )
        })}
      </div>

      <motion.button
        initial={{ y: '-50%' }}
        whileHover={{ scale: 1.1, y: '-50%' }}
        whileTap={{ scale: 0.9, y: '-50%' }}
        onClick={next}
        style={{ position: 'absolute', right: '-40px', top: '50%', zIndex: 20, width: 44, height: 44, borderRadius: '50%', border: 'none', background: '#fff', color: '#eb677d', boxShadow: '0 4px 12px rgba(196,69,105,0.2)', cursor: 'pointer', fontSize: '1.4rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >❯</motion.button>

      {/* Dots */}
      <div style={{ display: 'flex', justifyContent: 'center', gap: '8px', marginTop: '20px' }}>
        {products.map((_, idx) => (
          <motion.button
            key={idx}
            onClick={() => goTo(idx)}
            animate={{
              width: idx === current ? 24 : 8,
              background: idx === current ? '#eb677d' : 'rgba(235,103,125,0.25)',
            }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
            style={{ height: 8, borderRadius: 50, border: 'none', cursor: 'pointer', padding: 0 }}
          />
        ))}
      </div>
    </div>
  )
}

// ─── Review Card ──────────────────────────────────────────────────────────────
function ReviewCard({ review: r, index = 0, onImageClick }) {
  const [expanded, setExpanded] = useState(false)
  const [hovered, setHovered] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.08 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: '#ffffff',
        borderRadius: '16px',
        border: '1px solid rgba(196,69,105,0.1)',
        boxShadow: hovered
          ? '0 10px 30px rgba(196,69,105,0.08), 0 4px 10px rgba(0,0,0,0.02)'
          : '0 4px 16px rgba(0,0,0,0.03)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)',
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        cursor: 'default',
        flexShrink: 0,
        width: '260px',
      }}
    >
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
            {[1, 2, 3, 4, 5].map(s => (
              <Star
                key={s}
                size={14}
                fill={s <= r.rating ? '#F59E0B' : 'transparent'}
                stroke={s <= r.rating ? '#F59E0B' : '#E5E7EB'}
                strokeWidth={2}
              />
            ))}
          </div>
          <span style={{ fontFamily: 'Georgia, serif', fontSize: '3rem', color: 'rgba(196,69,105,0.08)', lineHeight: 0.5, marginTop: '10px' }}>"</span>
        </div>

        {r.productName && (
          <div style={{
            fontSize: '0.7rem', color: '#E8607B', fontWeight: 700, marginBottom: '10px',
            textTransform: 'uppercase', letterSpacing: '0.05em',
            display: 'inline-flex', alignItems: 'center', gap: '4px'
          }}>
            <ShoppingBag size={10} /> {r.productName}
          </div>
        )}

        <div style={{ flex: 1, marginBottom: '16px' }}>
          <p style={{
            color: '#4A2E20', lineHeight: 1.6, fontSize: '0.85rem', margin: 0,
            display: '-webkit-box', WebkitBoxOrient: 'vertical',
            overflow: 'hidden', WebkitLineClamp: expanded ? 'unset' : 3
          }}>
            {r.comment}
          </p>
          {r.comment?.length > 100 && (
            <button
              onClick={() => setExpanded(v => !v)}
              style={{ background: 'none', border: 'none', padding: '4px 0 0', cursor: 'pointer', fontSize: '0.75rem', fontWeight: 600, color: '#C44569', textDecoration: 'underline' }}
            >
              {expanded ? 'Read Less' : 'Read More'}
            </button>
          )}
        </div>

        {r.images?.length > 0 && (
          <div style={{
            display: 'flex', gap: '10px', marginBottom: '16px',
            overflowX: 'auto', paddingBottom: '4px',
            WebkitOverflowScrolling: 'touch',
            scrollbarWidth: 'none', // Firefox
            msOverflowStyle: 'none', // IE/Edge
          }}>
            {r.images.map((img, i) => (
              <div
                key={i}
                onClick={() => onImageClick?.(img)}
                style={{
                  flexShrink: 0,
                  width: r.images.length === 1 ? '100%' : '140px',
                  height: r.images.length === 1 ? '160px' : '100px',
                  borderRadius: '12px',
                  overflow: 'hidden',
                  border: '1px solid rgba(0,0,0,0.04)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  cursor: 'zoom-in'
                }}
              >
                <img src={img} alt="review" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
            ))}
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '16px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, #fdf0f4, #f8c8dc)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#C44569', fontWeight: 800, fontSize: '0.9rem',
            border: '1px solid rgba(196,69,105,0.1)'
          }}>
            {(r.userName || 'C').charAt(0).toUpperCase()}
          </div>

          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#1A0A05', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {r.userName || 'Customer'}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
              <ShieldCheck size={12} color="#10B981" />
              <span style={{ fontSize: '0.65rem', color: '#10B981', fontWeight: 600 }}>Verified</span>
              <span style={{ fontSize: '0.65rem', color: '#9CA3AF' }}>• {new Date(r.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

// ─── Instagram Card ───────────────────────────────────────────────────────────
// ─── Instagram Card ───────────────────────────────────────────────────────────
/*
function InstagramCard({ url, index }) {
  useEffect(() => {
    if (window.instgrm) {
      window.instgrm.Embeds.process()
      return
    }

    const existing = document.getElementById(
      'instagram-embed-script'
    )

    if (!existing) {
      const script = document.createElement('script')
      script.id = 'instagram-embed-script'
      script.src =
        'https://www.instagram.com/embed.js'
      script.async = true

      script.onload = () => {
        window.instgrm?.Embeds.process()
      }

      document.body.appendChild(script)
    }
  }, [url])

  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noreferrer noopener"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: .5,
        delay: index * .08
      }}
      style={{
        width: 'min(340px,90vw)',
        background:'#fff',
        borderRadius:'24px',
        overflow:'hidden',
        textDecoration:'none',
        flexShrink:0,
        boxShadow:
          '0 8px 24px rgba(196,69,105,.12)',
        border:
          '1px solid rgba(196,69,105,.08)'
      }}
    >

      
      <div
        style={{
          padding:'12px 16px',
          display:'flex',
          justifyContent:'space-between',
          alignItems:'center'
        }}
      >
        <div
          style={{
            display:'flex',
            gap:'10px',
            alignItems:'center'
          }}
        >
          <img
            src="/logo.jpeg"
            alt="Softoi"
            style={{
              width:36,
              height:36,
              borderRadius:'50%',
              objectFit:'cover'
            }}
          />

          <div>
            <div
              style={{
                fontWeight:800,
                fontSize:'.8rem',
                color:'#1A0A05'
              }}
            >
              softoi.store
            </div>

            <div
              style={{
                fontSize:'.68rem',
                color:'#C44569',
                fontWeight:700
              }}
            >
              View Profile
            </div>
          </div>
        </div>

        <Instagram
          size={18}
          color="#C44569"
        />
      </div>


      
      <div
        style={{
          background:'#fff',
          padding:'8px'
        }}
      >
        <blockquote
          className="instagram-media"
          data-instgrm-permalink={url}
          data-instgrm-version="14"
          style={{
            margin:0,
            maxWidth:'100%',
            minWidth:'100%'
          }}
        />
      </div>

    </motion.a>
  )
}*/


// ─── Mobile New Arrivals (3 visible, scrollable, centered in bg image) ───────
function MobileNewArrivals({ products }) {
  const [current, setCurrent] = useState(0)
  const trackRef = useRef(null)
  const total = products.length
  const VISIBLE = 3

  const GAP = 6

  const goTo = (idx) => {
    const newIdx = Math.max(0, Math.min(idx, total - VISIBLE))
    setCurrent(newIdx)
    if (trackRef.current) {
      const cardWidth = trackRef.current.children[0]?.offsetWidth || 0
      trackRef.current.scrollTo({ left: newIdx * (cardWidth + GAP), behavior: 'smooth' })
    }
  }

  const onScroll = () => {
    if (trackRef.current) {
      const cardWidth = trackRef.current.children[0]?.offsetWidth || 0
      const idx = Math.round(trackRef.current.scrollLeft / (cardWidth + GAP))
      setCurrent(Math.min(idx, total - VISIBLE))
    }
  }

  const activeDot = Math.min(current, total - VISIBLE)

  return (
    <div className="mobile-new-arrivals">
      <div
        className="mobile-new-arrivals-track"
        ref={trackRef}
        onScroll={onScroll}
      >
        {products.map(product => (
          <div key={product._id} className="new-arr-mobile-card">
            <div className="new-arr-mobile-img">
              <img src={product.imageUrl || product.images?.[0] || product.image} alt={product.name} />
              <div className="new-arr-mobile-badge">✦ {product.badge || 'New'}</div>
              <div className="new-arr-mobile-heart"><Heart size={10} color="#C44569" /></div>
            </div>
            <div className="new-arr-mobile-footer">
              <div className="new-arr-mobile-name">{product.name}</div>
              <div className="new-arr-mobile-bottom">
                <span className="new-arr-mobile-price">₹{product.price}</span>
                <Link to={`/products/${product._id}`} style={{ textDecoration: 'none' }}>
                  <button className="new-arr-mobile-btn"><ShoppingBag size={9} /> View</button>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
      {total > VISIBLE && (
        <div className="mobile-new-arrivals-dots">
          {Array.from({ length: total - VISIBLE + 1 }).map((_, idx) => (
            <button
              key={idx}
              onClick={() => goTo(idx)}
              style={{
                width: idx === activeDot ? 22 : 7,
                background: idx === activeDot ? '#eb677d' : 'rgba(235,103,125,0.28)',
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Layer Ups Showcase ───────────────────────────────────────────────────────
const LU_STYLES = `
  /* ─ section shell ─ */
  .lu-section {
    position: relative;
    overflow: hidden;
    background: #0d0608;
    padding: clamp(52px, 7vw, 96px) 0 clamp(52px, 7vw, 96px);
  }
  .lu-section::before {
    content: '';
    position: absolute; inset: 0; pointer-events: none;
    background: linear-gradient(145deg, #1a0810 0%, #0d0608 55%, #0e0d06 100%);
  }
  .lu-glow-a {
    position: absolute; border-radius: 50%; pointer-events: none;
    top: -120px; left: -100px; width: 500px; height: 500px;
    background: radial-gradient(circle, rgba(196,69,105,0.22) 0%, transparent 68%);
  }
  .lu-glow-b {
    position: absolute; border-radius: 50%; pointer-events: none;
    bottom: -100px; right: -80px; width: 420px; height: 420px;
    background: radial-gradient(circle, rgba(212,149,107,0.18) 0%, transparent 68%);
  }
  .lu-glow-c {
    position: absolute; border-radius: 50%; pointer-events: none;
    top: 40%; left: 50%; transform: translate(-50%, -50%);
    width: 600px; height: 300px;
    background: radial-gradient(ellipse, rgba(196,69,105,0.08) 0%, transparent 70%);
  }
  .lu-inner {
    position: relative; z-index: 2;
    max-width: 1380px; margin: 0 auto;
    padding: 0 clamp(18px, 5vw, 72px);
  }

  /* ── HEADER — title centred, controls on the right ── */
  .lu-header {
    position: relative;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: clamp(28px, 4vw, 52px);
    min-height: 60px;
  }
  .lu-title {
    font-family: Georgia, 'Times New Roman', serif;
    font-size: clamp(2rem, 6vw, 3.8rem);
    font-weight: 900;
    line-height: 1;
    letter-spacing: -0.03em;
    color: #fff;
    margin: 0;
    text-align: center;
    white-space: nowrap;
  }
  .lu-title em {
    font-style: italic;
    font-weight: 400;
    background: linear-gradient(135deg, #F8C8DC 0%, #eb677d 45%, #D4956B 100%);
    -webkit-background-clip: text; -webkit-text-fill-color: transparent;
    background-clip: text;
    letter-spacing: -0.02em;
  }
  /* controls sit in the right corner, absolute so they don't shift the title */
  .lu-header-right {
    position: absolute; right: 0; top: 50%; transform: translateY(-50%);
    display: flex; align-items: center; gap: 10px;
  }
  .lu-ctrl-btn {
    width: 40px; height: 40px; border-radius: 50%;
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.1);
    color: rgba(255,255,255,0.55);
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; font-size: 1.05rem;
    transition: all 0.22s ease; flex-shrink: 0;
  }
  .lu-ctrl-btn:hover {
    background: rgba(196,69,105,0.2); border-color: rgba(196,69,105,0.5);
    color: #F8C8DC; box-shadow: 0 0 14px rgba(196,69,105,0.3);
  }
  .lu-view-all {
    display: inline-flex; align-items: center; gap: 7px;
    text-decoration: none;
    font-size: clamp(0.72rem, 1.6vw, 0.84rem); font-weight: 700;
    letter-spacing: 0.06em; text-transform: uppercase;
    color: rgba(248,200,220,0.7);
    padding: 4px 8px;
    transition: all 0.22s ease; white-space: nowrap; flex-shrink: 0;
  }
  .lu-view-all:hover {
    color: #fff;
    text-shadow: 0 0 12px rgba(248,200,220,0.5);
  }

  /*
   * ─ FIXED GRID ─
   * Desktop:  hero col is 1.7× wider than side cols so images breathe
   *   hero (col 1):   spans 2 rows  → 2×230 + 14 = 474px tall
   *   side (cols 2-3): 2 rows × 230px, each ~28% viewport width
   * Row heights are fixed px — ZERO layout shift on page change
   */
  .lu-grid {
    display: grid;
    grid-template-columns: 1.7fr 1fr 1fr;
    grid-template-rows: 230px 230px;
    gap: 14px;
  }
  .lu-card-hero {
    grid-column: 1;
    grid-row: 1 / span 2;
  }

  /* ─ CARD ─ */
  .lu-card {
    position: relative; border-radius: 20px;
    overflow: hidden; background: #1a0a08;
    display: block; text-decoration: none;
    width: 100%; height: 100%;
  }
  .lu-card-img {
    width: 100%; height: 100%;
    object-fit: cover;
    object-position: center top;   /* keep subject visible, don't crop faces/tops */
    display: block;
    transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1);
  }
  .lu-card:hover .lu-card-img { transform: scale(1.06); }

  .lu-card-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(
      to top,
      rgba(8,2,1,0.96) 0%,
      rgba(8,2,1,0.52) 32%,
      rgba(8,2,1,0.08) 65%,
      transparent 100%
    );
  }
  .lu-card-hero .lu-card-overlay {
    background: linear-gradient(
      to top,
      rgba(8,2,1,0.94) 0%,
      rgba(8,2,1,0.48) 30%,
      rgba(8,2,1,0.05) 65%,
      transparent 100%
    );
  }

  /* ─ card info ─ */
  .lu-card-info {
    position: absolute; bottom: 0; left: 0; right: 0;
    padding: 14px 16px 17px;
  }
  .lu-card-name {
    font-size: clamp(0.72rem, 1.4vw, 0.88rem);
    font-weight: 700; color: rgba(255,255,255,0.92);
    margin: 0 0 9px; line-height: 1.3;
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
  }
  .lu-card-hero .lu-card-name {
    font-size: clamp(1rem, 1.8vw, 1.2rem);
    margin-bottom: 13px;
    white-space: normal;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .lu-card-bottom { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
  .lu-card-price {
    font-size: clamp(0.85rem, 1.4vw, 1.05rem);
    font-weight: 700; 
    color: #fdf0f4;
    flex-shrink: 0;
  }
  .lu-card-btn {
    background: rgba(196, 69, 105, 0.1);
    color: #F8C8DC;
    border: 1px solid rgba(196, 69, 105, 0.3);
    border-radius: 50px; padding: 6px 18px;
    font-size: clamp(0.58rem, 1vw, 0.65rem); font-weight: 600;
    letter-spacing: 0.08em; text-transform: uppercase;
    cursor: pointer; text-align: center;
    transition: all 0.3s ease;
  }
  .lu-card-btn:hover {
    background: rgba(196, 69, 105, 0.9);
    color: #fff;
    border-color: rgba(196, 69, 105, 0.9);
    box-shadow: 0 4px 16px rgba(196, 69, 105, 0.4);
    transform: translateY(-2px);
  }

  @keyframes lu-appear {
    from { opacity: 0; transform: scale(0.97); }
    to   { opacity: 1; transform: scale(1); }
  }
  .lu-card { animation: lu-appear 0.35s ease both; }

  /* ─ skeleton ─ */
  .lu-skeleton {
    display: block; width: 100%; height: 100%; border-radius: 20px;
    background: linear-gradient(90deg, #1a0a08 0%, #2e1410 50%, #1a0a08 100%);
    background-size: 200% 100%;
    animation: lu-shimmer 1.5s ease-in-out infinite;
  }
  @keyframes lu-shimmer {
    0%   { background-position: -200% 0; }
    100% { background-position:  200% 0; }
  }

  /* ─ dots ─ */
  .lu-dots {
    display: flex; justify-content: center; gap: 7px;
    margin-top: clamp(18px, 3vw, 30px);
  }
  .lu-dot {
    height: 4px; width: 18px; border-radius: 50px; border: none;
    padding: 0; cursor: pointer; background: rgba(255,255,255,0.14);
    transition: all 0.3s ease;
  }
  .lu-dot.active {
    width: 28px;
    background: linear-gradient(90deg, #C44569, #E8607B);
    box-shadow: 0 0 8px rgba(196,69,105,0.5);
  }

  /* ─ tablet ─ */
  @media (max-width: 900px) {
    .lu-grid { grid-template-rows: 185px 185px; gap: 11px; }
  }

  /* ─ mobile ─ */
  @media (max-width: 650px) {
    .lu-header { min-height: 48px; }
    .lu-title { font-size: clamp(1.7rem, 8vw, 2.6rem); }
    .lu-header-right { gap: 7px; top: -40px; transform: none; }
    .lu-view-all { padding: 4px; font-size: 0.55rem; }
    .lu-ctrl-btn { width: 32px; height: 32px; font-size: 0.85rem; }
    .lu-grid {
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 220px 165px 165px;
      gap: 9px;
    }
    .lu-card-hero { grid-column: 1 / span 2; grid-row: 1; }
    .lu-card { border-radius: 14px; }
    .lu-skeleton { border-radius: 14px; }
    .lu-card-info { padding: 10px 11px 13px; }
    .lu-card-name { font-size: 0.7rem; margin-bottom: 7px; }
    .lu-card-hero .lu-card-name { font-size: 0.8rem; }
    .lu-card-price { font-size: 0.8rem; padding: 0; }
    .lu-card-btn { font-size: 0.5rem; padding: 4px 10px; }
  }
  @media (max-width: 400px) {
    .lu-grid { grid-template-rows: 190px 148px 148px; gap: 7px; }
    .lu-card-hero { grid-row: 1; }
  }
`

function injectLuStyles() {
  let tag = document.getElementById('lu-styles')
  if (!tag) {
    tag = document.createElement('style')
    tag.id = 'lu-styles'
    document.head.appendChild(tag)
  }
  tag.textContent = LU_STYLES
}

const LU_PAGE_SIZE = 5 // 1 hero + 2×2 (uses fewer slots when not enough products)

function LayerUpsShowcase({ products = [], loading }) {
  const [page, setPage] = useState(0)

  useEffect(() => { injectLuStyles() }, [])

  // Shuffle all products, then take exactly 10 — 2 fixed slides of 5 each
  // New random order on every page visit/refresh
  const shuffled = useMemo(() => {
    if (products.length === 0) return []
    const arr = [...products]
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]]
    }
    // Cap at 10 so we always have exactly 2 pages of 5
    return arr.slice(0, 10)
  }, [products])

  // Always exactly 2 slides (page 0 = items 0-4, page 1 = items 5-9)
  const TOTAL_PAGES = 2

  // Auto-cycle between the two slides every 5s
  useEffect(() => {
    if (shuffled.length < LU_PAGE_SIZE) return
    const t = setInterval(() => setPage(p => (p + 1) % TOTAL_PAGES), 5000)
    return () => clearInterval(t)
  }, [shuffled.length])

  if (!loading && products.length === 0) return null

  const isLoading = loading || products.length === 0

  // Each slide: always exactly 5 slots, pad with null only during loading
  const display = isLoading
    ? Array(LU_PAGE_SIZE).fill(null)
    : shuffled.slice(page * LU_PAGE_SIZE, (page + 1) * LU_PAGE_SIZE)

  return (
    <section className="lu-section">
      <div className="lu-glow-a" />
      <div className="lu-glow-b" />
      <div className="lu-glow-c" />
      <div className="lu-inner">

        <div className="lu-header">
          <h2 className="lu-title">Layer&nbsp;<em>Ups</em></h2>
          <div className="lu-header-right">
            <Link to="/products?search=layer+ups" className="lu-view-all">
              Shop All <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        <div className="lu-grid">
          {display.map((p, i) => {
            const isHero = i === 0
            const cls = `lu-card${isHero ? ' lu-card-hero' : ''}`

            if (!p) {
              return <div key={`skel-${i}`} className={cls}><span className="lu-skeleton" /></div>
            }
            const imgSrc = p.imageUrl || p.images?.[0] || p.image || ''
            return (
              <Link key={`${page}-${i}`} to={`/products/${p._id}`} className={cls}>
                <img src={imgSrc} alt={p.name} className="lu-card-img" loading="lazy" />
                <div className="lu-card-overlay" />
                <div className="lu-card-info">
                  <div className="lu-card-bottom">
                    <span className="lu-card-price">&#8377;{p.price}</span>
                    <button className="lu-card-btn" onClick={e => { e.preventDefault(); window.location.href = `/products/${p._id}` }}>
                      Shop Now
                    </button>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        <div className="lu-dots">
          {[0, 1].map(i => (
            <button key={i} className={`lu-dot${i === page ? ' active' : ''}`} onClick={() => setPage(i)} />
          ))}
        </div>

      </div>
    </section>
  )
}

// ─── Home Page ────────────────────────────────────────────────────────────────
export default function Home() {
  const [zoomedImage, setZoomedImage] = useState(null)
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [keychains, setKeychains] = useState([])
  const [flowers, setFlowers] = useState([])
  const [layerUps, setLayerUps] = useState([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState(null)
  const [recentReviews, setRecentReviews] = useState([])
  const [reviewsLoading, setReviewsLoading] = useState(true)
  const [ads, setAds] = useState([])
  const [slides, setSlides] = useState([])

  useEffect(() => {
    Promise.all([
      api.get('/products?featured=true'),
      api.get('/categories'),
      api.get('/products?sort=newest&limit=8'),
      api.get('/products?category=keychains&limit=12'),
      api.get('/products?category=flowers&limit=12'),
      api.get('/slides?active=true'),
    ]).then(([p, c, n, k, f, s]) => {
      setFeatured(p.data)
      setCategories(c.data)
      setNewArrivals(n.data)
      setKeychains(k.data)
      setFlowers(f.data)
      setSlides(s.data)
      setApiError(null)
    }).catch(err => setApiError(err.response?.data?.message || err.message || 'Failed to load data'))
      .finally(() => setLoading(false))

    // Layer Ups — find the real slug from categories list, then fetch
    // (slug has a timestamp suffix, so we can't hardcode it)
    api.get('/categories')
      .then(r => {
        const cat = r.data.find(c =>
          c.name.toLowerCase().replace(/\s+/g, '') === 'layerups' ||
          c.slug.startsWith('layer-ups')
        )
        const slug = cat ? cat.slug : 'layer-ups'
        return api.get(`/products?category=${encodeURIComponent(slug)}&limit=50`)
      })
      .then(r => setLayerUps(r.data))
      .catch(() => setLayerUps([]))
  }, [])

  useEffect(() => {
    api.get('/reviews/recent')
      .then(r => setRecentReviews(r.data))
      .catch(() => { })
      .finally(() => setReviewsLoading(false))
  }, [])

  useEffect(() => {
    api.get('/ads?active=true')
      .then(r => setAds(r.data))
      .catch(() => setAds([]))
  }, [])

  return (
    <div>
      {/* ═══ HERO ═══ */}
      <section className="hero-section" style={{
        background: 'linear-gradient(150deg, #fff5f8 0%, #fff8f4 50%, #fffaf5 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div className="dot-pattern" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', top: '-8%', right: '-8%', width: '600px', height: '600px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(196,69,105,0.12) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '-15%', left: '-8%', width: '500px', height: '500px', borderRadius: '50%', background: 'radial-gradient(circle, rgba(238,214,196,0.28) 0%, transparent 70%)', pointerEvents: 'none' }} />

        {/* ═══ AD BANNER (sits between fixed navbar and hero content) ═══ */}
        {ads && ads.length > 0 && (
          <div style={{ width: '100%', position: 'relative', zIndex: 10 }}>
            <AdCarousel ads={ads} />
          </div>
        )}

        <HeroSlider slides={slides} />
      </section>

      {/* ═══ CIRCULAR CATEGORIES ═══ */}
      <section style={{ background: '#fff', padding: 'clamp(12px, 3vw, 24px) 0 clamp(10px, 2vw, 20px) 0' }}>
        <div className="page-container">
          <div className="categories-slider" style={{
            display: 'flex',
            justifyContent: categories?.length > 4 ? 'flex-start' : 'center',
            gap: 'clamp(16px, 8vw, 120px)',
            flexWrap: 'nowrap',
            overflowX: 'auto',
            padding: '10px 16px',
            scrollSnapType: 'x mandatory',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none'
          }}>
            <style>{`
              .categories-slider::-webkit-scrollbar {
                display: none;
              }
              .categories-slider > a, .categories-slider > div {
                scroll-snap-align: start;
                flex-shrink: 0;
              }
            `}</style>
            {loading ? (
              [...Array(4)].map((_, i) => (
                <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                  <div className="skeleton" style={{ width: 'clamp(60px, 17vw, 220px)', height: 'clamp(60px, 17vw, 220px)', borderRadius: '50%' }}></div>
                  <div className="skeleton" style={{ width: '60px', height: '14px', borderRadius: '4px' }}></div>
                </div>
              ))
            ) : apiError ? null : (
              categories.map((cat, i) => {
                const img = cat.recentImage || cat.image || '/category_card/softtoy.png';

                return (
                  <Link to={`/products?category=${cat.slug}`} key={cat._id} style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'clamp(8px, 1.5vw, 16px)', cursor: 'pointer' }}>
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      transition={{ type: "spring", stiffness: 300 }}
                      style={{
                        width: 'clamp(64px, 18vw, 230px)',
                        height: 'clamp(64px, 18vw, 230px)',
                        borderRadius: '50%',
                        background: 'linear-gradient(45deg, #eb677d, #f8c8dc, #eb677d)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: 'clamp(2px, 0.4vw, 4px)',
                        boxShadow: '0 4px 15px rgba(235, 103, 125, 0.15)',
                        boxSizing: 'border-box'
                      }}
                    >
                      <img src={img} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', border: 'clamp(2px, 0.6vw, 6px) solid #fff', boxSizing: 'border-box' }} />
                    </motion.div>
                    <span style={{ fontSize: 'clamp(0.65rem, 2.2vw, 1.3rem)', fontWeight: 700, color: '#4a3033', textAlign: 'center' }}>
                      {cat.name}
                    </span>
                  </Link>
                )
              })
            )}
          </div>
        </div>
      </section>

      {/* ═══ FEATURED PRODUCTS ═══ */}
      <section style={{ background: '#fff', padding: 'clamp(40px, 6vw, 72px) 0 clamp(0px, 2vw, 24px)', overflow: 'hidden' }}>
        <div className="page-container">
          <AnimatedSection>
            <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 'clamp(24px, 4vw, 48px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: '8px' }}>
                <h2 style={{ fontSize: 'clamp(1.2rem, 4.5vw, 2rem)', fontWeight: 700, color: '#4a3033', margin: 0, fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}>
                  Featured Products
                </h2>
                <Link to="/products" style={{ textDecoration: 'none', flexShrink: 0 }}>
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
          </AnimatedSection>
        </div>
        {loading ? (
          <div className="page-container">
            <LoadingQuote style={{ marginBottom: '20px' }} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '24px' }}>
              {[...Array(4)].map((_, i) => <div key={i} className="skeleton" style={{ height: '340px', borderRadius: '20px' }} />)}
            </div>
          </div>
        ) : apiError ? (
          <p style={{ color: '#C44569', textAlign: 'center', padding: '40px 0' }}>{apiError}</p>
        ) : (
          <NewArrivalsSlider products={featured.length > 0 ? featured : newArrivals} arrowsPosition="bottom" />
        )}
      </section>

      {/* ═══ LAYER UPS ═══ */}
      <LayerUpsShowcase
        products={layerUps.length > 0 ? layerUps : (newArrivals.length > 0 ? newArrivals : featured)}
        loading={loading}
      />











      {/* ═══ KEYCHAIN CAROUSEL ═══ */}
      {keychains.length > 0 && <KeychainCarousel products={keychains} />}

      {/* ═══ BRAND STRIP ═══ */}
      <section style={{
        background: '#fff8f9',
        borderTop: '1px solid rgba(196,69,105,0.1)',
        borderBottom: '1px solid rgba(196,69,105,0.1)',
        padding: '20px 0',
      }}>
        <div className="marquee-outer">
          <div className="marquee-track">
            {[...Array(4)].map((_, dupIdx) => (
              <div key={dupIdx} style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
                {[
                  '/strip_logos/handmade.png',
                  '/strip_logos/gift.png',
                  '/strip_logos/eco.png',
                  '/strip_logos/fast.png',
                  '/strip_logos/sustainable.png',
                  '/strip_logos/image.png',
                ].map((src) => (
                  <div key={src + dupIdx} style={{ padding: '0 44px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <img src={src} alt="" style={{ height: 70, width: 'auto', objectFit: 'contain', display: 'block' }} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ BOUQUET GARDEN ═══ */}
      {flowers.length > 0 && <BouquetGarden products={flowers} />}

      {/* ═══ VIDEO SHOWCASE ═══ */}
      <section style={{ padding: '0', background: '#1A0A05', position: 'relative', overflow: 'hidden' }}>
        <video
          src="https://res.cloudinary.com/dpt4zxb6j/video/upload/v1777208689/crochet_video_ceptwa.mp4"
          autoPlay muted loop playsInline
          style={{ width: '100%', display: 'block', maxHeight: '100vh', minHeight: '420px', objectFit: 'cover' }}
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(26,10,5,0.18) 0%, rgba(26,10,5,0.55) 60%, rgba(26,10,5,0.82) 100%)',
          pointerEvents: 'none',
        }} />
        <div style={{
          position: 'absolute', bottom: 0, left: 0, right: 0,
          padding: 'clamp(28px, 6vw, 72px) clamp(20px, 5vw, 80px)',
          zIndex: 2,
        }}>
          <div style={{ maxWidth: '680px' }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '7px',
              padding: '6px 14px', borderRadius: '50px', marginBottom: 'clamp(10px, 2vw, 18px)',
              background: 'rgba(196,69,105,0.28)',
              border: '1px solid rgba(248,200,220,0.3)',
            }}>
              <Sparkles size={12} color="#F8C8DC" />
              <span style={{ fontSize: '0.68rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#F8C8DC' }}>
                Behind the Magic
              </span>
            </div>
            <h2 style={{
              fontSize: 'clamp(1.75rem, 5vw, 3.25rem)',
              fontWeight: 900, color: '#fff',
              letterSpacing: '-0.028em', lineHeight: 1.08,
              marginBottom: 'clamp(10px, 2vw, 18px)',
            }}>
              Watch Us{' '}
              <span style={{
                background: 'linear-gradient(135deg, #F8C8DC 10%, #E8607B 60%, #D4956B 100%)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
              }}>
                Create
              </span>
            </h2>
            <p style={{
              fontSize: 'clamp(0.85rem, 2vw, 1.05rem)',
              color: 'rgba(248,200,220,0.8)',
              lineHeight: 1.72, maxWidth: '480px',
              marginBottom: 'clamp(18px, 3vw, 32px)',
              fontWeight: 400,
            }}>
              Every product is handcrafted with love — watch the care and detail that goes into each piece we make.
            </p>
            <Link to="/products" style={{ textDecoration: 'none' }}>
              <button
                style={{
                  background: 'linear-gradient(135deg, #C44569, #E8607B)',
                  color: '#fff', padding: 'clamp(11px, 2vw, 15px) clamp(22px, 3vw, 32px)',
                  borderRadius: '50px', fontWeight: 700,
                  fontSize: 'clamp(0.8rem, 1.8vw, 0.9375rem)',
                  border: 'none', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', gap: '8px',
                  boxShadow: '0 8px 28px rgba(196,69,105,0.5)',
                  transition: 'all 0.25s',
                }}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 36px rgba(196,69,105,0.6)' }}
                onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(196,69,105,0.5)' }}
              >
                <ShoppingBag size={16} /> Shop Handmade
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* ═══ CUSTOM ORDER BANNER ═══ */}
      <section className="custom-order-section">
        <div className="page-container">
          <AnimatedSection>
            <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 'clamp(24px, 4vw, 48px)', padding: '0 clamp(16px, 4vw, 24px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: '8px' }}>
                <h2 style={{ fontSize: 'clamp(1.2rem, 4.5vw, 2rem)', fontWeight: 700, color: '#4a3033', margin: 0, fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}>
                  Custom Orders
                </h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <div style={{ width: '40px', height: '3px', backgroundColor: '#eb677d', borderRadius: '4px' }} />
                <Heart fill="#eb677d" color="#eb677d" size={12} />
              </div>
            </div>
          </AnimatedSection>
        </div>
        <div className="custom-order-grid">

          {/* LEFT — Tell us about your idea */}
          <div className="custom-order-content">
            <h2 className="custom-order-title">
              Tell us about your idea
            </h2>

            <p className="custom-order-copy">
              Share your thoughts and we'll bring
              <br />
              them to life with our hands
              <span className="pink-heart">♡</span>
            </p>

            <div className="custom-order-fields">

              {/* What would you like? */}
              <div className="custom-order-field">
                <div className="custom-order-icon">
                  <svg viewBox="0 0 24 24">
                    <rect x="3.5" y="8" width="17" height="12.5" rx="2" />
                    <path d="M12 8v12.5M3.5 12h17" />
                    <path d="M12 8H8.8a2.8 2.8 0 1 1 0-5.6C10.8 2.4 12 8 12 8Z" />
                    <path d="M12 8h3.2a2.8 2.8 0 1 0 0-5.6C13.2 2.4 12 8 12 8Z" />
                  </svg>
                </div>

                <div>
                  <div className="custom-order-label">
                    What would you like?
                  </div>
                  {/* <div className="custom-order-hint">
                    e.g. Crochet Toy, Keychain, Bouquet
                  </div> */}
                </div>
              </div>

              {/* Colors / Style */}
              <div className="custom-order-field">
                <div className="custom-order-icon">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3a9 9 0 0 0 0 18h1.2a2.2 2.2 0 0 0 0-4.4h-.7a2.1 2.1 0 0 1 0-4.2H15A6 6 0 0 0 15 3h-3Z" />
                    <circle cx="7.5" cy="10" r="1" />
                    <circle cx="10" cy="7" r="1" />
                    <circle cx="14" cy="7" r="1" />
                  </svg>
                </div>

                <div>
                  <div className="custom-order-label">
                    Your desired tones and vibe
                  </div>

                </div>
              </div>

              {/* Deadline */}
              <div className="custom-order-field">
                <div className="custom-order-icon">
                  <svg viewBox="0 0 24 24">
                    <rect x="3.5" y="5.5" width="17" height="15" rx="2" />
                    <path d="M7 3.5v4M17 3.5v4M3.5 9.5h17" />
                  </svg>
                </div>

                <div>
                  <div className="custom-order-label">
                    When do you need it?
                  </div>
                  {/* <div className="custom-order-hint">
                    e.g. Birthday, Anniversary, Any special day
                  </div> */}
                </div>
              </div>

            </div>
          </div>


          {/* RIGHT — Why Custom Orders image */}
          <div className="custom-order-art">
            <img
              src="https://res.cloudinary.com/dvobdamjr/image/upload/v1787514825/ChatGPT_Image_Aug_24__2026__12_23_48_AM-removebg-preview_tnj9s9.png"
              alt="Why choose Softoi custom orders"
            />
          </div>

        </div>


        {/* CENTERED BUTTON BELOW BOTH COLUMNS */}
        <div className="custom-order-button-wrap">
          <Link to="/custom-order" style={{ textDecoration: 'none' }} onClick={() => window.scrollTo(0, 0)}>
            <button
              type="button"
              className="custom-order-button"
            >
              ♡ &nbsp; Place Custom Order
            </button>
          </Link>
        </div>

      </section>

      {/* ═══ CUSTOMER REVIEWS ═══ */}
      <section style={{ padding: 'clamp(36px, 6vw, 72px) 0', background: 'linear-gradient(180deg, #fff 0%, #fff5f8 100%)' }}>
        <div className="page-container">
          <AnimatedSection>
            <div style={{ display: 'flex', flexDirection: 'column', marginBottom: 'clamp(24px, 4vw, 48px)', padding: '0 clamp(16px, 4vw, 24px)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'nowrap', gap: '8px' }}>
                <h2 style={{ fontSize: 'clamp(1.2rem, 4.5vw, 2rem)', fontWeight: 700, color: '#4a3033', margin: 0, fontFamily: 'Georgia, serif', whiteSpace: 'nowrap' }}>
                  Happy Customers
                </h2>
                <Link to="/products" style={{ textDecoration: 'none', flexShrink: 0 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', color: '#eb677d', fontSize: 'clamp(0.75rem, 3vw, 0.9rem)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                    Shop & Review <ArrowRight size={14} />
                  </span>
                </Link>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' }}>
                <div style={{ width: '40px', height: '3px', backgroundColor: '#eb677d', borderRadius: '4px' }} />
                <Heart fill="#eb677d" color="#eb677d" size={12} />
              </div>
            </div>
          </AnimatedSection>

          {reviewsLoading ? (
            <div style={{ display: 'flex', gap: '20px', overflow: 'hidden' }}>
              {[...Array(3)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: '360px', borderRadius: '24px', minWidth: '220px' }} />
              ))}
            </div>
          ) : recentReviews.length === 0 ? null : (
            <>
              <div className="marquee-outer" style={{ paddingBottom: '8px' }}>
                <div className="marquee-track" style={{ gap: '20px', alignItems: 'stretch', animationDuration: `${Math.max(20, recentReviews.length * 6)}s` }}>
                  {[...recentReviews, ...recentReviews, ...recentReviews, ...recentReviews].map((r, i) => (
                    <ReviewCard key={`${r._id}-${i}`} review={r} index={i % recentReviews.length} onImageClick={setZoomedImage} />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* ═══ FEATURE STRIP ═══ */}
      <section style={{ padding: 'clamp(24px, 4vw, 48px) 0', background: '#fff' }}>
        <div className="page-container">
          <AnimatedSection>
            <div className="unified-feature-strip">
              {FEATURES.map((f, i) => (
                <div key={f.title} className="unified-feature-item">
                  <div className="unified-feature-content">
                    <div className="unified-feature-icon" style={{ background: f.color }}>
                      <f.icon color={f.iconColor} strokeWidth={2.5} />
                    </div>
                    <div className="unified-feature-text">
                      <div className="unified-feature-title">{f.title}</div>
                      <div className="unified-feature-desc">{f.desc}</div>
                    </div>
                  </div>
                  {i < FEATURES.length - 1 && (
                    <div className="unified-feature-divider" />
                  )}
                </div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* ═══ INSTAGRAM FEED ═══
       {INSTA_POST_URLS.length > 0 && (
        <section style={{ padding: 'clamp(48px, 8vw, 96px) 0', background: 'linear-gradient(180deg, #fffaf5 0%, #fff5f8 100%)' }}>
          <div className="page-container">
            <AnimatedSection>
              <div style={{ textAlign: 'center', marginBottom: 'clamp(32px, 5vw, 56px)' }}>
                <div className="section-label" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Instagram size={12} color="#C44569" /> As Seen On Instagram
                </div>
                <h2 style={{ fontSize: 'clamp(1.6rem, 3.5vw, 2.75rem)', fontWeight: 900, color: '#1A0A05', letterSpacing: '-0.025em' }}>
                  Follow the Love
                </h2>
                <p style={{ color: '#8B6655', fontSize: 'clamp(0.875rem, 2vw, 1rem)', maxWidth: '440px', margin: '14px auto 0', lineHeight: 1.7 }}>
                  Real posts from our feed. Tag us{' '}
                  <a
                    href="https://instagram.com/softoi.store"
                    target="_blank"
                    rel="noreferrer noopener"
                    style={{ color: '#C44569', fontWeight: 700, textDecoration: 'none' }}
                  >
                    @softoi.store
                  </a>
                </p>
              </div>
            </AnimatedSection>

            <div className="marquee-outer">
              <div
                className="marquee-track"
                style={{
                  gap: '20px',
                  alignItems: 'stretch',
                  animationDuration: `${Math.max(20, INSTA_POST_URLS.length * 6)}s`,
                }}
              >
                {INSTA_POST_URLS.map((url,i)=>(
                  <InstagramCard
                    key={i}
                    url={url}
                    index={i}
                  />
                ))}
              </div>
            </div>

            <AnimatedSection>
              <div style={{ textAlign: 'center', marginTop: 'clamp(28px, 5vw, 44px)' }}>
                <a
                  href="https://instagram.com/softoi.store"
                  target="_blank"
                  rel="noreferrer noopener"
                  style={{ textDecoration: 'none' }}
                  aria-label="Follow Softoi on Instagram"
                >
                  <button className="btn-secondary" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                    <Instagram size={15} /> Follow on Instagram
                  </button>
                </a>
              </div>
            </AnimatedSection>
          </div>
        </section>
      )}


     

      {/* ═══ CTA BANNER ═══ */}
      <section style={{ padding: 'clamp(36px, 6vw, 72px) 0', background: '#fff' }}>
        <div className="page-container">
          <AnimatedSection>
            <div style={{
              borderRadius: '32px',
              background: 'linear-gradient(135deg, #1A0A05 0%, #3D1A25 40%, #2D1010 100%)',
              padding: 'clamp(48px, 7vw, 80px)', textAlign: 'center',
              position: 'relative', overflow: 'hidden',
            }}>
              <div style={{ position: 'absolute', top: '-60px', right: '-60px', width: '280px', height: '280px', borderRadius: '50%', background: 'rgba(196,69,105,0.12)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', bottom: '-80px', left: '-40px', width: '320px', height: '320px', borderRadius: '50%', background: 'rgba(248,200,220,0.07)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', top: '30px', left: '20%', width: '8px', height: '8px', borderRadius: '50%', background: 'rgba(248,200,220,0.5)', pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', bottom: '40px', right: '25%', width: '6px', height: '6px', borderRadius: '50%', background: 'rgba(196,69,105,0.6)', pointerEvents: 'none' }} />

              <div style={{ position: 'relative', zIndex: 1 }}>
                <div style={{ fontSize: '0.7rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#E8A0B8', marginBottom: '16px' }}>
                  Start Your Journey
                </div>
                <h2 style={{ fontSize: 'clamp(1.75rem, 4.5vw, 3rem)', fontWeight: 900, color: '#fff', marginBottom: '16px', letterSpacing: '-0.025em', lineHeight: 1.1 }}>
                  Every Piece Has<br />a Story to Tell
                </h2>
                <p style={{ color: 'rgba(248,200,220,0.75)', fontSize: '1.0625rem', maxWidth: '480px', margin: '0 auto 36px', lineHeight: 1.75 }}>
                  Join thousands of happy customers who have found their perfect handmade treasure. Crafted with love, delivered with care.
                </p>
                <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link to="/products" style={{ textDecoration: 'none' }}>
                    <button
                      style={{
                        background: 'linear-gradient(135deg, #C44569, #E8607B)',
                        color: '#fff', padding: '15px 36px', borderRadius: '50px',
                        fontWeight: 700, fontSize: '0.9375rem', border: 'none', cursor: 'pointer',
                        boxShadow: '0 8px 28px rgba(196,69,105,0.45)',
                        transition: 'all 0.25s', display: 'inline-flex', alignItems: 'center', gap: '8px',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 14px 36px rgba(196,69,105,0.55)' }}
                      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 28px rgba(196,69,105,0.45)' }}
                    >
                      <ShoppingBag size={17} /> Shop Now
                    </button>
                  </Link>
                  <Link to="/contact" style={{ textDecoration: 'none' }}>
                    <button
                      style={{
                        background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.9)',
                        padding: '15px 32px', borderRadius: '50px',
                        fontWeight: 600, fontSize: '0.9375rem',
                        border: '1.5px solid rgba(255,255,255,0.25)',
                        cursor: 'pointer', transition: 'all 0.25s',
                        display: 'inline-flex', alignItems: 'center', gap: '8px',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.18)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)' }}
                      onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.25)' }}
                    >
                      Custom Order
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </AnimatedSection>
        </div>
      </section>

      <AnimatePresence>
        {zoomedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomedImage(null)}
            style={{
              position: 'fixed', inset: 0, zIndex: 99999,
              background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              cursor: 'zoom-out', padding: '20px'
            }}
          >
            <motion.img
              src={zoomedImage}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              style={{
                maxWidth: '100%', maxHeight: '100%', objectFit: 'contain',
                borderRadius: '12px', boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
                cursor: 'default'
              }}
              onClick={e => e.stopPropagation()}
            />
            <button
              onClick={() => setZoomedImage(null)}
              style={{
                position: 'absolute', top: '20px', right: '20px',
                background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff',
                width: '40px', height: '40px', borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', fontSize: '1.2rem'
              }}
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}