import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';

// ─── Particle data — mapped to CQI units for perfect responsiveness ─────────
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  size: (4 + Math.random() * 10) / 12, // px to cqi
  x: (Math.random() * 500) / 12,
  y: (Math.random() * 500) / 12,
  dur: 3 + Math.random() * 5,
  delay: Math.random() * 3,
  color: ['#F8C8DC', '#C44569', '#E8A0B8', '#EED6C4', '#FDDDE6'][i % 5],
  orbitRadius: (140 + Math.random() * 120) / 12, // px to cqi
  orbitSpeed: (2 + Math.random() * 4) * (Math.random() > 0.5 ? 1 : -1),
  orbitOffset: (Math.PI * 2 * i) / 18,
}));

// ─── Logo Showcase ────────────────────────────────────────────────────────────
function LogoShowcase() {
  const containerRef = useRef(null);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [hovered, setHovered] = useState(false);
  const [ripples, setRipples] = useState([]);

  const springX = useSpring(mouseX, { stiffness: 60, damping: 18 });
  const springY = useSpring(mouseY, { stiffness: 60, damping: 18 });

  const rotateX = useTransform(springY, [-200, 200], [18, -18]);
  const rotateY = useTransform(springX, [-200, 200], [-18, 18]);
  const glowX = useTransform(springX, [-200, 200], [30, 70]);
  const glowY = useTransform(springY, [-200, 200], [30, 70]);

  const handleMouseMove = useCallback((e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    mouseX.set(e.clientX - cx);
    mouseY.set(e.clientY - cy);
  }, [mouseX, mouseY]);

  const handleMouseLeave = useCallback(() => {
    mouseX.set(0);
    mouseY.set(0);
    setHovered(false);
  }, [mouseX, mouseY]);

  const handleClick = useCallback((e) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const id = Date.now();
    // Using percentages so the ripple scales perfectly with CQI container
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setRipples(r => [...r, { id, x, y }]);
    setTimeout(() => setRipples(r => r.filter(rp => rp.id !== id)), 900);
  }, []);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.88, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
      style={{
        position: 'relative',
        width: '45cqi',
        height: '45cqi',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        perspective: '800px',
      }}
    >
      <motion.div
        animate={{ scale: [1, 1.12, 1], opacity: [0.45, 0.7, 0.45] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '41.6cqi', height: '41.6cqi', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(248,200,220,0.5) 0%, rgba(196,69,105,0.12) 45%, transparent 70%)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ scale: [1.05, 0.95, 1.05], opacity: [0.3, 0.55, 0.3] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '35cqi', height: '35cqi', borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(238,214,196,0.4) 0%, transparent 65%)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 22, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '36.6cqi', height: '36.6cqi', borderRadius: '50%',
          border: '0.15cqi dashed rgba(196,69,105,0.22)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 34, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '30cqi', height: '30cqi', borderRadius: '50%',
          border: '0.08cqi dashed rgba(248,200,220,0.45)',
          pointerEvents: 'none',
        }}
      />
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 55, repeat: Infinity, ease: 'linear' }}
        style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: '43.3cqi', height: '43.3cqi', borderRadius: '50%',
          border: '0.08cqi dashed rgba(196,69,105,0.1)',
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
            width: `${p.orbitRadius * 2}cqi`, height: `${p.orbitRadius * 2}cqi`,
            marginTop: `-${p.orbitRadius}cqi`, marginLeft: `-${p.orbitRadius}cqi`,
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
              width: `${p.size}cqi`, height: `${p.size}cqi`, borderRadius: '50%',
              background: `radial-gradient(circle, ${p.color}, rgba(196,69,105,0.3))`,
              boxShadow: `0 0 ${p.size * 2}cqi ${p.color}`,
              transform: 'translate(-50%, -50%)',
            }}
          />
        </motion.div>
      ))}

      {PARTICLES.slice(8).map(p => (
        <motion.div
          key={p.id}
          animate={{
            x: [0, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5, 0],
            y: [0, (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 5, 0],
            scale: [1, 1.6, 0.8, 1],
            opacity: [0.2, 0.9, 0.4, 0.2],
          }}
          transition={{ duration: p.dur * 1.4, repeat: Infinity, ease: 'easeInOut', delay: p.delay }}
          style={{
            position: 'absolute',
            left: `${p.x}cqi`, top: `${p.y}cqi`,
            width: `${p.size * 0.7}cqi`, height: `${p.size * 0.7}cqi`, borderRadius: '50%',
            background: p.color, pointerEvents: 'none', zIndex: 1,
          }}
        />
      ))}

      <motion.div
        style={{
          position: 'absolute', top: '50%', left: '50%',
          width: '25cqi', height: '25cqi', borderRadius: '50%',
          background: useTransform(
            [glowX, glowY],
            ([gx, gy]) => `radial-gradient(circle at ${gx}% ${gy}%, rgba(248,180,210,0.55) 0%, transparent 70%)`
          ),
          transform: 'translate(-50%, -50%)',
          pointerEvents: 'none', zIndex: 3,
        }}
      />

      <motion.div
        style={{ position: 'relative', zIndex: 5, rotateX, rotateY, transformStyle: 'preserve-3d' }}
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
            position: 'absolute', inset: '-2cqi', borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(248,180,210,0.6) 0%, rgba(196,69,105,0.18) 55%, transparent 75%)',
            filter: 'blur(1.5cqi)', pointerEvents: 'none',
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
            width: '31.6cqi', height: '31.6cqi', objectFit: 'contain', borderRadius: '50%',
            boxShadow: '0 2.6cqi 6.6cqi rgba(196,69,105,0.28), 0 1cqi 2.6cqi rgba(61,35,20,0.14), 0 0 0 0.15cqi rgba(248,200,220,0.4)',
            display: 'block',
          }}
        />
      </motion.div>

      <AnimatePresence>
        {ripples.map(rp => (
          <motion.div
            key={rp.id}
            initial={{ width: 0, height: 0, opacity: 0.7, left: `${rp.x}%`, top: `${rp.y}%` }}
            animate={{ width: '26.6cqi', height: '26.6cqi', opacity: 0, left: `${rp.x}%`, top: `${rp.y}%` }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            style={{
              position: 'absolute', borderRadius: '50%', transform: 'translate(-50%, -50%)',
              border: '0.15cqi solid rgba(196,69,105,0.5)', pointerEvents: 'none', zIndex: 20,
            }}
          />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Main Hero Slider Component ───────────────────────────────────────────────
export default function HeroSlider({ slides = [] }) {
  const [currentSlide, setCurrentSlide] = useState(0);

  const dynamicSlidesCount = slides ? slides.length : 0;
  const slidesCount = 2 + dynamicSlidesCount; // 2 hardcoded slides + dynamic slides

  // Auto-play interval
  useEffect(() => {
    if (slidesCount <= 1) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slidesCount);
    }, 6000);
    return () => clearInterval(timer);
  }, [currentSlide, slidesCount]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slidesCount);
  const prevSlide = () => setCurrentSlide((prev) => (prev === 0 ? slidesCount - 1 : prev - 1));

  return (
    <div className="hero-slider-wrapper">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Chicle&family=Kavoon&family=Nunito:wght@400;600;700;800;900&family=Inter:wght@400;500;600&display=swap');

        .hero-slider-wrapper {
            position: relative;
            width: 100%;
            max-width: 1600px;
            aspect-ratio: 1200 / 460; 
            container-type: inline-size; 
            background-color: transparent;
            overflow: hidden;
            border-radius: clamp(2px, 2.5cqi, 32px);
            margin: 0 auto;
            font-family: 'Inter', sans-serif;
        }

        .slide {
            position: absolute; top: 0; left: 0;
            width: 100%; height: 100%;
            opacity: 0; visibility: hidden;
            transition: opacity 0.8s ease-in-out, visibility 0.8s;
            display: flex; align-items: center;
        }

        .slide.active {
            opacity: 1; visibility: visible; z-index: 2;
        }

        /* Lowered the minimum clamp values so it scales perfectly on mobile */
        .safe-padding {
            padding-left: clamp(2px, 9cqi, 110px);
            padding-right: clamp(2px, 9cqi, 110px);
            width: 100%;
        }

        /* --- Slide 1 Layout (Text Left, Logo Right) --- */
        .logo-slide-bg {
            position: absolute; inset: 0;
            background: transparent;
            z-index: 1;
        }
        
        .layout-2col {
            position: relative; z-index: 10; width: 100%; height: 100%;
            display: flex; align-items: center; justify-content: space-between;
        }

        .text-col { flex: 0 1 50cqi; z-index: 10; }
        .logo-col { flex: 0 0 45cqi; height: 100%; display: flex; align-items: center; justify-content: center; }

        /* --- Slide 2 Layout (Background Image) --- */
        .slide-bg-img {
            position: absolute; inset: 0;
            background-size: cover; background-position: right center; background-repeat: no-repeat;
            z-index: 1;
        }
        
        .slide-bg-img::before {
            content: ''; position: absolute; inset: 0;
            background: linear-gradient(90deg, #fef1f3 35%, rgba(254, 241, 243, 0.8) 45%, transparent 55%);
        }

        .slide-full-img {
            position: absolute; inset: 0;
            background-size: cover; background-position: center; background-repeat: no-repeat;
            z-index: 1;
        }

        .full-photo-link {
            position: absolute; inset: 0; z-index: 15;
            display: block; width: 100%; height: 100%;
            cursor: pointer; text-decoration: none;
        }

        .layout-1col {
            position: relative; z-index: 10; display: flex; flex-direction: column;
            justify-content: center; align-items: flex-start; height: 100%;
            max-width: 65cqi;
        }

        /* --- Typography --- */
        .tagline {
            display: flex; align-items: center; gap: 6px;
            font-size: clamp(2px, 0.95cqi, 14px); font-weight: 700; color: #eb677d;
            text-transform: uppercase; letter-spacing: 1.5px; margin-bottom: clamp(2px, 1cqi, 12px);
            font-family: 'Nunito', sans-serif;
        }
        
        .hero-h1 {
            font-family: 'Kavoon', serif; 
            font-size: clamp(4px, 4.8cqi, 62px); 
            color: #4a3033; font-weight: 400; line-height: 1.06; 
            margin: 0 0 clamp(2px, 1.3cqi, 20px) 0;
            letter-spacing: normal;
            filter: drop-shadow(2px 2px 0px rgba(235, 103, 125, 0.15));
        }
        
        .hero-p {
            font-family: 'Inter', sans-serif;
            font-size: clamp(2px, 1.35cqi, 18px); color: #6B4533; 
            line-height: 1.6; margin: 0 0 clamp(2px, 2.5cqi, 30px) 0; 
            max-width: 44cqi;
            font-weight: 400;
        }

        .gradient-text {
            background: linear-gradient(135deg, #C44569, #D4956B);
            -webkit-background-clip: text; -webkit-text-fill-color: transparent;
        }

        /* --- Buttons --- */
        .btn-group { display: flex; gap: clamp(2px, 1.2cqi, 16px); }
        .btn {
            padding: clamp(2px, 1cqi, 16px) clamp(4px, 2.3cqi, 32px); 
            border-radius: 30px; font-family: 'Nunito', sans-serif; 
            font-size: clamp(4px, 1.16cqi, 16px); font-weight: 700;
            cursor: pointer; text-decoration: none; display: inline-flex; 
            align-items: center; gap: 6px; transition: all 0.3s ease; border: 2px solid transparent;
        }
        .btn-solid { background-color: #eb677d; color: #fff; box-shadow: 0 4px 14px rgba(235, 103, 125, 0.3); }
        .btn-solid:hover { background-color: #d4566c; transform: translateY(-2px); box-shadow: 0 6px 18px rgba(235, 103, 125, 0.4); }
        .btn-outline { background-color: #fff; color: #eb677d; border-color: #f0b5c1; }
        .btn-outline:hover { background-color: #fcf4f5; border-color: #eb677d; }

        /* --- Slider Controls --- */
        .nav-btn {
            position: absolute; top: 50%; transform: translateY(-50%);
            width: clamp(8px, 3.6cqi, 48px); height: clamp(8px, 3.6cqi, 48px);
            background-color: #fff; border: 1px solid rgba(196,69,105,0.2); border-radius: 50%;
            box-shadow: 0 4px 12px rgba(0,0,0,0.08); cursor: pointer; z-index: 30;
            display: flex; justify-content: center; align-items: center; transition: all 0.3s ease;
        }
        .nav-btn svg { width: clamp(4px, 1.2cqi, 20px); fill: #C44569; transition: fill 0.3s; }
        .nav-btn:hover { background-color: #C44569; }
        .nav-btn:hover svg { fill: #fff; }
        
        .prev-btn { left: clamp(4px, 1.6cqi, 24px); }
        .next-btn { right: clamp(4px, 1.6cqi, 24px); }

        .dots {
            position: absolute; bottom: clamp(4px, 2.5cqi, 32px); left: 50%; transform: translateX(-50%);
            display: flex; gap: 8px; z-index: 30;
        }
        .dot {
            width: clamp(2px, 0.8cqi, 12px); height: clamp(2px, 0.8cqi, 12px);
            background-color: rgba(196,69,105,0.25); border-radius: 50%; cursor: pointer; transition: 0.4s ease;
        }
        .dot.active {
            width: clamp(6px, 2.5cqi, 36px); border-radius: 10px; background-color: #C44569;
        }

        /* --- MOBILE SPECIFIC SCALING --- */
        @media (max-width: 768px) {
            .hero-slider-wrapper {
                aspect-ratio: 16 / 9; /* Slightly taller than desktop, but not overly tall */
                border-radius: 0 0 clamp(8px, 4vw, 24px) clamp(8px, 4vw, 24px); /* Flat top, rounded bottom */
            }
            .safe-padding {
                padding-left: 10vw;
                padding-right: 10vw;
            }
            .text-col {
                flex: 0 1 52%; 
            }
            .logo-col {
                flex: 0 0 45%;
            }
            .layout-1col {
                max-width: 100%; /* Give Slide 2 full width on mobile to fit buttons */
            }
            .tagline {
                font-size: 2vw;
                margin-bottom: 1.5vw;
            }
            .hero-h1 {
                font-size: 5vw;
                margin-bottom: 2vw;
                line-height: 1.1;
            }
            .hero-p {
                font-size: 2.5vw;
                margin-bottom: 3vw;
                max-width: 90%;
            }
            .btn {
                font-size: 11px;
                padding: 6px 14px;
                white-space: nowrap; /* prevent text wrapping inside buttons */
            }
            .btn-group {
                gap: 8px;
                flex-wrap: nowrap;
            }
            .nav-btn {
                width: 6vw;
                height: 6vw;
            }
            .nav-btn svg { width: 3vw; }
            .prev-btn { left: 8px; }
            .next-btn { right: 8px; }
            .dots { bottom: 12px; }
            .dot { width: 4px; height: 4px; }
            .dot.active { width: 12px; }
        }
      `}</style>

      {/* ═══ SLIDE 1: Text (Left) + 3D Logo (Right) ═══ */}
      <div className={`slide ${currentSlide === 0 ? 'active' : ''}`}>
        <div className="logo-slide-bg"></div>
        <div className="layout-2col safe-padding">
          <div className="text-col">
            {/* Removed NEW ARRIVAL tagline */}
            <h1 className="hero-h1" style={{ whiteSpace: 'nowrap' }}>
              <span style={{ position: 'relative', display: 'inline-block' }}>
                Woven With Love,
                <svg style={{ position: 'absolute', bottom: '-2px', left: 0, width: '100%', height: 'clamp(4px, 1.2cqi, 12px)', zIndex: -1 }} viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                  <path d="M2 10 Q 50 2, 100 8 T 198 2" stroke="#eb677d" strokeWidth="5" strokeLinecap="round" />
                </svg>
              </span> <br />
              <span style={{ background: 'linear-gradient(135deg, #eb677d 10%, #d4566c 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>Made For You</span>
            </h1>
            <p className="hero-p" style={{ maxWidth: '40cqi' }}>
              Little bundles of joy, woven with absolute care. Bring home the softest crochet companions to brighten up your world!
            </p>
            <div className="btn-group">
              <button className="btn btn-solid">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ width: '1em', height: '1em' }}>
                  <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
                  <line x1="3" y1="6" x2="21" y2="6"></line>
                  <path d="M16 10a4 4 0 0 1-8 0"></path>
                </svg>
                Shop Now
              </button>
            </div>
          </div>
          <div className="logo-col">
            <LogoShowcase />
          </div>
        </div>
      </div>

      {/* ═══ SLIDE 2: Background Image (Original) ═══ */}
      <div className={`slide ${currentSlide === 1 ? 'active' : ''}`}>
        <div
          className="slide-bg-img"
          style={{ backgroundImage: "url('/slider_images/slide2.webp')" }}
        ></div>
        <div className="layout-1col safe-padding">
          <h1 className="hero-h1">
            Handmade <br />
            <span style={{ color: '#eb677d', position: 'relative', display: 'inline-block' }}>
              Treasures,
              <svg style={{ position: 'absolute', bottom: '-2px', left: 0, width: '100%', height: 'clamp(4px, 1.2cqi, 12px)', zIndex: -1 }} viewBox="0 0 200 12" fill="none" preserveAspectRatio="none">
                <path d="M2 10 Q 50 2, 100 8 T 198 2" stroke="#eb677d" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span> <br />
            Made with Love
            <svg viewBox="0 0 24 24" style={{ display: 'inline-block', width: 'clamp(16px, 2.6cqi, 36px)', height: 'clamp(16px, 2.6cqi, 36px)', fill: 'none', stroke: '#eb677d', strokeWidth: 2.5, transform: 'rotate(15deg) translateY(4px)', marginLeft: '4px' }}>
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path>
            </svg>
          </h1>
          <p className="hero-p">
            Cute, cozy and crafted with care <br />to make every moment special.
          </p>
          <div className="btn-group">
            <button className="btn btn-outline">Explore Collection</button>
          </div>
        </div>
      </div>

      {/* ═══ DYNAMIC SLIDES ═══ */}
      {slides && slides.map((slide, index) => {
        const slideIndex = index + 2; // Offset by 2 static slides
        
        if (slide.isFullPhoto) {
          return (
            <div key={slide._id || index} className={`slide ${currentSlide === slideIndex ? 'active' : ''}`}>
              {slide.buttonLink && (
                <a href={slide.buttonLink} className="full-photo-link" aria-label="Slide link"></a>
              )}
              <div
                className="slide-full-img"
                style={{ backgroundImage: `url('${slide.image}')` }}
              ></div>
            </div>
          );
        }

        return (
          <div key={slide._id || index} className={`slide ${currentSlide === slideIndex ? 'active' : ''}`}>
            <div
              className="slide-bg-img"
              style={{ backgroundImage: `url('${slide.image}')` }}
            ></div>
            <div className="layout-1col safe-padding">
              <h1 className="hero-h1">
                {slide.mainHeading && (
                  <span dangerouslySetInnerHTML={{ __html: slide.mainHeading.replace(/\n/g, '<br/>') }} />
                )}
              </h1>
              {slide.subHeading && (
                <p className="hero-p">
                  <span dangerouslySetInnerHTML={{ __html: slide.subHeading.replace(/\n/g, '<br/>') }} />
                </p>
              )}
              {(slide.buttonText || slide.buttonLink) && (
                <div className="btn-group">
                  <a href={slide.buttonLink || '#'} className="btn btn-solid" style={{ textDecoration: 'none' }}>
                    {slide.buttonText || 'Explore Now'}
                  </a>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* ═══ Navigation Controls ═══ */}
      {slidesCount > 1 && (
        <>
          <button className="nav-btn prev-btn" onClick={prevSlide}>
            <svg viewBox="0 0 24 24"><path d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"></path></svg>
          </button>
          <button className="nav-btn next-btn" onClick={nextSlide}>
            <svg viewBox="0 0 24 24"><path d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"></path></svg>
          </button>

          <div className="dots">
            {Array.from({ length: slidesCount }).map((_, index) => (
              <div
                key={index}
                className={`dot ${currentSlide === index ? 'active' : ''}`}
                onClick={() => setCurrentSlide(index)}
              ></div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
