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
    <section style={{
      padding: '16px 0',
      background: '#fff',
      width: '100%',
    }}>
      {/* Full-width container - NO page-container constraint */}
      <div style={{ width: '100%', paddingRight: 0, paddingLeft: 0 }}>
        <div style={{
          position: 'relative',
          borderRadius: 0,
          overflow: 'hidden',
          boxShadow: 'none',
          border: 'none',
          width: '100%',
        }}>
          {activeAd.link ? (
            <a
              href={activeAd.link}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'block', textDecoration: 'none' }}
            >
              <img
                src={activeAd.image}
                alt={activeAd.title || 'Advertisement'}
                style={{
                  width: '100%',
                  height: 'clamp(120px, 25vw, 300px)',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </a>
          ) : (
            <img
              src={activeAd.image}
              alt={activeAd.title || 'Advertisement'}
              style={{
                width: '100%',
                height: 'clamp(120px, 25vw, 300px)',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          )}

          {/* Overlay with gradient for text readability */}
          {(activeAd.title || normalizedAds.length > 1) && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.3) 100%)',
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  width: '100%',
                  padding: 'clamp(16px, 3vw, 24px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingLeft: 'clamp(16px, 5vw, 40px)',
                  paddingRight: 'clamp(16px, 5vw, 40px)',
                }}
              >
                {/* Left: Title and subtitle */}
                <div style={{ minWidth: 0 }}>
                  {activeAd.title && (
                    <div
                      style={{
                        fontSize: 'clamp(0.9rem, 2vw, 1.2rem)',
                        fontWeight: 800,
                        color: '#fff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {activeAd.title}
                    </div>
                  )}
                  {activeAd.link && (
                    <div
                      style={{
                        fontSize: 'clamp(0.7rem, 1.5vw, 0.8rem)',
                        color: 'rgba(255,255,255,0.75)',
                        marginTop: '3px',
                      }}
                    >
                      Tap to explore →
                    </div>
                  )}
                </div>

                {/* Right: Navigation dots */}
                {normalizedAds.length > 1 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      flexShrink: 0,
                    }}
                  >
                    {normalizedAds.map((ad, idx) => (
                      <button
                        key={ad._id || `${ad.image}-${idx}`}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show ad ${idx + 1}`}
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          border: 'none',
                          background:
                            idx === activeIndex
                              ? '#fff'
                              : 'rgba(255,255,255,0.4)',
                          cursor: 'pointer',
                          padding: 0,
                          transition: 'all 0.2s ease',
                        }}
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
}          {activeAd.link ? (
            <a
              href={activeAd.link}
              target="_blank"
              rel="noreferrer"
              style={{ display: 'block', textDecoration: 'none' }}
            >
              <img
                src={activeAd.image}
                alt={activeAd.title || 'Advertisement'}
                style={{
                  width: '100%',
                  height: 'clamp(120px, 25vw, 300px)',
                  objectFit: 'cover',
                  display: 'block',
                }}
              />
            </a>
          ) : (
            <img
              src={activeAd.image}
              alt={activeAd.title || 'Advertisement'}
              style={{
                width: '100%',
                height: 'clamp(120px, 25vw, 300px)',
                objectFit: 'cover',
                display: 'block',
              }}
            />
          )}

          {/* Overlay with gradient for text readability */}
          {(activeAd.title || normalizedAds.length > 1) && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,0.3) 100%)',
                display: 'flex',
                alignItems: 'flex-end',
              }}
            >
              <div
                style={{
                  width: '100%',
                  padding: 'clamp(16px, 3vw, 24px)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '12px',
                  paddingLeft: 'clamp(16px, 5vw, 40px)',
                  paddingRight: 'clamp(16px, 5vw, 40px)',
                }}
              >
                {/* Left: Title and subtitle */}
                <div style={{ minWidth: 0 }}>
                  {activeAd.title && (
                    <div
                      style={{
                        fontSize: 'clamp(0.9rem, 2vw, 1.2rem)',
                        fontWeight: 800,
                        color: '#fff',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {activeAd.title}
                    </div>
                  )}
                  {activeAd.link && (
                    <div
                      style={{
                        fontSize: 'clamp(0.7rem, 1.5vw, 0.8rem)',
                        color: 'rgba(255,255,255,0.75)',
                        marginTop: '3px',
                      }}
                    >
                      Tap to explore →
                    </div>
                  )}
                </div>

                {/* Right: Navigation dots */}
                {normalizedAds.length > 1 && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      flexShrink: 0,
                    }}
                  >
                    {normalizedAds.map((ad, idx) => (
                      <button
                        key={ad._id || `${ad.image}-${idx}`}
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Show ad ${idx + 1}`}
                        style={{
                          width: '8px',
                          height: '8px',
                          borderRadius: '50%',
                          border: 'none',
                          background:
                            idx === activeIndex
                              ? '#fff'
                              : 'rgba(255,255,255,0.4)',
                          cursor: 'pointer',
                          padding: 0,
                          transition: 'all 0.2s ease',
                        }}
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
