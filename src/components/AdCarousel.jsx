import { useEffect, useMemo, useState } from 'react';

export default function AdCarousel({ ads = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);

  const normalizedAds = useMemo(() => ads.filter(Boolean), [ads]);

  useEffect(() => {
    if (normalizedAds.length <= 1) return undefined;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % normalizedAds.length);
    }, 5000);
    return () => window.clearInterval(interval);
  }, [normalizedAds.length]);

  if (!normalizedAds.length) return null;

  const activeAd = normalizedAds[activeIndex];

  return (
    <section style={{ padding: '20px 1.5rem 0', background: 'linear-gradient(180deg, #fff 0%, #fff7fa 100%)' }}>
      <div className="page-container" style={{ width: '100%' }}>
        <div style={{ position: 'relative', borderRadius: '24px', overflow: 'hidden', boxShadow: '0 24px 70px rgba(196,69,105,0.12)', border: '1px solid rgba(196,69,105,0.12)' }}>
          {activeAd.link ? (
            <a href={activeAd.link} target="_blank" rel="noreferrer" style={{ display: 'block', textDecoration: 'none' }}>
              <img src={activeAd.image} alt={activeAd.title || 'Advertisement'} style={{ width: '100%', height: 'clamp(180px, 32vw, 320px)', objectFit: 'cover', display: 'block' }} />
            </a>
          ) : (
            <img src={activeAd.image} alt={activeAd.title || 'Advertisement'} style={{ width: '100%', height: 'clamp(180px, 32vw, 320px)', objectFit: 'cover', display: 'block' }} />
          )}

          {(activeAd.title || normalizedAds.length > 1) && (
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.5) 100%)', display: 'flex', alignItems: 'flex-end' }}>
              <div style={{ width: '100%', padding: '24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
                <div>
                  {activeAd.title && <div style={{ fontSize: 'clamp(1rem, 2vw, 1.25rem)', fontWeight: 800, color: '#fff' }}>{activeAd.title}</div>}
                  {activeAd.link && <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.82)', marginTop: '4px' }}>Tap to open</div>}
                </div>

                {normalizedAds.length > 1 && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {normalizedAds.map((ad, idx) => (
                      <button
                        key={ad._id || `${ad.image}-${idx}`}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show ad ${idx + 1}`}
                        style={{ width: '10px', height: '10px', borderRadius: '50%', border: 'none', background: idx === activeIndex ? '#fff' : 'rgba(255,255,255,0.45)', cursor: 'pointer', padding: 0 }}
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
