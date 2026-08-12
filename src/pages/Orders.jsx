import { useState, useEffect } from 'react'
import { Package, ChevronDown, ChevronUp } from 'lucide-react'
import AnimatedSection from '../components/AnimatedSection'
import LoadingQuote from '../components/LoadingQuote'
import { useAuth } from '../context/AuthContext'
import api from '../utils/api'

const STATUS_COLORS = {
  pending: 'status-pending',
  confirmed: 'status-confirmed',
  processing: 'status-processing',
  shipped: 'status-shipped',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)
  const { isCustomerAuth, customerUser } = useAuth()

  useEffect(() => {
    if (!isCustomerAuth || !customerUser?.email) {
      setLoading(false)
      return
    }

    setLoading(true)
    api.get('/users/me/orders')
      .then(res => setOrders(res.data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [customerUser, isCustomerAuth])

  const fmt = (d) => new Intl.DateTimeFormat('en-IN', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(new Date(d))

  return (
    <div style={{ paddingTop: '70px', minHeight: '100vh', background: '#FFF6EC' }}>
      <div className="page-container" style={{ padding: '24px 1rem 64px', maxWidth: '800px', margin: '0 auto' }}>
        
        <AnimatedSection>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Package size={24} color="#E8A0B8" />
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#7A5C4E' }}>Your Orders</h1>
          </div>
        </AnimatedSection>

        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <LoadingQuote style={{ marginBottom: '8px' }} />
            {[1, 2].map(i => <div key={i} className="skeleton" style={{ height: '140px', borderRadius: '12px' }} />)}
          </div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 0', color: '#9E7B6C', background: '#fff', borderRadius: '12px', border: '1px solid rgba(248,200,220,0.2)' }}>
            <Package size={40} color="#F8C8DC" style={{ margin: '0 auto 12px', display: 'block' }} />
            <h3 style={{ fontWeight: 800, color: '#7A5C4E', marginBottom: '8px', fontSize: '1.1rem' }}>No orders found</h3>
            <p style={{ fontSize: '0.9rem' }}>We couldn't find any orders for this email address.</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {orders.map((order, i) => (
              <AnimatedSection key={order._id} delay={i * 0.05}>
                <div className="order-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid rgba(248,200,220,0.3)', overflow: 'hidden', boxShadow: '0 2px 8px rgba(122,92,78,0.03)' }}>
                  
                  {/* Order Header */}
                  <div className="order-header" style={{ background: 'rgba(248,200,220,0.1)', padding: '12px 16px', borderBottom: '1px solid rgba(248,200,220,0.2)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
                    <div className="order-header-info" style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>
                      <div>
                        <div className="order-label">Order Placed</div>
                        <div className="order-value">{fmt(order.createdAt)}</div>
                      </div>
                      <div>
                        <div className="order-label">Total</div>
                        <div className="order-value">₹{order.total?.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="hide-mobile">
                        <div className="order-label">Ship To</div>
                        <div className="order-value accent">{order.shipping?.firstName}</div>
                      </div>
                    </div>
                    <div className="order-header-actions" style={{ textAlign: 'right' }}>
                      <div className="order-label">Order # {order.orderId}</div>
                      <div className="order-value accent" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '4px' }} onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                        Details {expanded === order._id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                      </div>
                    </div>
                  </div>

                  {/* Order Body */}
                  <div style={{ padding: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
                      <h3 style={{ fontSize: '1rem', fontWeight: 800, color: order.status === 'delivered' ? '#16a34a' : '#7A5C4E', textTransform: 'capitalize', margin: 0 }}>
                        {order.status}
                      </h3>
                      <div style={{ background: order.paymentMethod === 'Razorpay' ? 'rgba(22,163,74,0.1)' : 'rgba(196,69,105,0.06)', color: order.paymentMethod === 'Razorpay' ? '#16a34a' : '#C44569', padding: '4px 10px', borderRadius: '6px', fontSize: '0.7rem', fontWeight: 700, border: `1px solid ${order.paymentMethod === 'Razorpay' ? 'rgba(22,163,74,0.2)' : 'rgba(196,69,105,0.1)'}` }}>
                        {order.paymentMethod === 'Razorpay' ? 'Paid Online' : 'COD'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                      {order.items?.map((item, j) => (
                        <div key={j} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <div className="order-item-img" style={{ width: '64px', height: '64px', flexShrink: 0, borderRadius: '8px', border: '1px solid rgba(248,200,220,0.4)', overflow: 'hidden' }}>
                            <img src={item.imageUrl || item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{ fontWeight: 700, color: '#7A5C4E', fontSize: '0.9rem', marginBottom: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {item.name}
                            </div>
                            <div style={{ fontSize: '0.8rem', color: '#9E7B6C', marginBottom: '6px' }}>
                              <span style={{ fontWeight: 700, color: '#7A5C4E' }}>₹{item.price?.toLocaleString('en-IN')}</span> &nbsp; • &nbsp; Qty: {item.quantity}
                            </div>
                            <button className="btn-secondary" style={{ padding: '4px 12px', fontSize: '0.7rem', borderRadius: '100px' }}>
                              Buy again
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Expanded Details */}
                    {expanded === order._id && (
                      <div className="order-expanded" style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px dashed rgba(248,200,220,0.6)', display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                        {order.shipping && (
                          <div style={{ flex: '1 1 200px' }}>
                            <div style={{ fontWeight: 800, color: '#7A5C4E', marginBottom: '8px', fontSize: '0.8rem', textTransform: 'uppercase' }}>Shipping Address</div>
                            <div style={{ fontSize: '0.8rem', color: '#9E7B6C', lineHeight: 1.5 }}>
                              <div style={{ fontWeight: 700, color: '#7A5C4E' }}>{order.shipping.firstName} {order.shipping.lastName}</div>
                              <div>{order.shipping.address}</div>
                              <div>{order.shipping.city}, {order.shipping.state} {order.shipping.zipCode}</div>
                              <div style={{ marginTop: '4px' }}>Phone: <span style={{ color: '#7A5C4E', fontWeight: 600 }}>{order.shipping.phone}</span></div>
                            </div>
                          </div>
                        )}
                        <div style={{ flex: '1 1 200px' }}>
                          <div style={{ fontWeight: 800, color: '#7A5C4E', marginBottom: '8px', fontSize: '0.8rem', textTransform: 'uppercase' }}>Order Summary</div>
                          <div style={{ fontSize: '0.8rem', color: '#9E7B6C', lineHeight: 1.6 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span>Subtotal:</span>
                              <span style={{ color: '#7A5C4E', fontWeight: 600 }}>₹{order.subtotal?.toLocaleString('en-IN')}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                              <span>Shipping:</span>
                              <span style={{ color: '#7A5C4E', fontWeight: 600 }}>{order.shippingCost === 0 ? 'FREE' : `₹${order.shippingCost}`}</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#C44569', marginTop: '8px', paddingTop: '8px', borderTop: '1px dashed rgba(248,200,220,0.6)' }}>
                              <span>Total:</span>
                              <span>₹{order.total?.toLocaleString('en-IN')}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              </AnimatedSection>
            ))}
          </div>
        )}
      </div>

      <style>{`
        .order-label { font-size: 0.65rem; color: #9E7B6C; text-transform: uppercase; margin-bottom: 2px; font-weight: 700; letter-spacing: 0.5px; }
        .order-value { font-size: 0.85rem; color: #7A5C4E; font-weight: 600; }
        .order-value.accent { color: #C44569; }
        
        @media(max-width: 600px) {
          .order-header { flex-direction: column; gap: 8px !important; padding: 10px 12px !important; }
          .order-header-info { gap: 12px !important; justify-content: space-between; width: 100%; }
          .order-header-actions { text-align: left !important; margin-top: 4px; padding-top: 8px; border-top: 1px solid rgba(248,200,220,0.2); display: flex; justify-content: space-between; align-items: center; }
          .hide-mobile { display: none; }
          .order-item-img { width: 56px !important; height: 56px !important; }
          .order-card { border-radius: 8px !important; }
          .order-search { padding: 12px !important; flex-direction: column; align-items: stretch !important; }
          .order-search .btn-primary { justify-content: center; }
          .order-expanded { gap: 16px !important; flex-direction: column; }
        }
      `}</style>
    </div>
  )
}
