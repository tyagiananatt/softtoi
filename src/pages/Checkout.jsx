import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { CheckCircle, ChevronRight, Package } from 'lucide-react'
import emailjs from '@emailjs/browser'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useToast } from '../context/ToastContext'
import api from '../utils/api'

const STEPS = ['Shipping', 'Review', 'Payment']
const INDIAN_STATES = ['Andhra Pradesh','Assam','Bihar','Delhi','Goa','Gujarat','Haryana','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Punjab','Rajasthan','Tamil Nadu','Telangana','Uttar Pradesh','West Bengal']

const empty = { firstName: '', lastName: '', email: '', phone: '', address: '', city: '', state: '', zipCode: '', notes: '' }

export default function Checkout() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState(empty)
  const [selectedAddressId, setSelectedAddressId] = useState(null)
  const [isNewAddress, setIsNewAddress] = useState(false)
  const [savingAddress, setSavingAddress] = useState(false)
  const { items: cartItems, clearCart, isLPU, setIsLPU } = useCart()
  const [paymentMethod, setPaymentMethod] = useState(isLPU ? 'COD' : 'Razorpay')
  const [errors, setErrors] = useState({})
  const [placing, setPlacing] = useState(false)
  const [order, setOrder] = useState(null)
  const { addToast } = useToast()
  const { customerUser, isCustomerAuth, refreshCustomer } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const directBuyItem = location.state?.directBuy
  const items = directBuyItem ? [directBuyItem] : cartItems
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shippingCost = subtotal === 0 ? 0 : (isLPU ? 0 : 99)
  const total = subtotal + shippingCost

  useEffect(() => {
    if (!isLPU && paymentMethod !== 'Razorpay') {
      setPaymentMethod('Razorpay')
    }
  }, [isLPU, paymentMethod])

  useEffect(() => {
    if (!customerUser) return
    if (customerUser.addresses && customerUser.addresses.length > 0) {
      if (!selectedAddressId && !isNewAddress) {
        const addr = customerUser.addresses[0]
        setSelectedAddressId(addr._id)
        setForm(addr)
      }
    } else {
      setIsNewAddress(true)
      setForm(current => ({
        ...current,
        firstName: current.firstName || customerUser.fullName?.split(' ')[0] || '',
        lastName: current.lastName || customerUser.fullName?.split(' ').slice(1).join(' ') || '',
        email: current.email || customerUser.email || '',
        phone: current.phone || customerUser.phone || '',
      }))
    }
  }, [customerUser, selectedAddressId, isNewAddress])

  if (items.length === 0 && !order) {
    return (
      <div style={{ paddingTop: '70px', minHeight: '100vh', background: '#FFF6EC', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Package size={56} color="#F8C8DC" style={{ margin: '0 auto 16px', display: 'block' }} />
          <h2 style={{ color: '#7A5C4E', marginBottom: '16px' }}>Your cart is empty</h2>
          <Link to="/products"><button className="btn-primary">Shop Now</button></Link>
        </div>
      </div>
    )
  }

  const validate = () => {
    const e = {}
    if (!form.firstName.trim()) e.firstName = 'Required'
    if (!form.lastName.trim()) e.lastName = 'Required'
    if (!form.email.trim() || !/\S+@\S+\.\S+/.test(form.email)) e.email = 'Valid email required'
    if (!form.phone.trim() || !/^\d{10}$/.test(form.phone.replace(/\s/g, ''))) e.phone = '10-digit phone required'
    if (!form.address.trim()) e.address = 'Required'
    if (!form.city.trim()) e.city = 'Required'
    if (!form.state) e.state = 'Required'
    if (!form.zipCode.trim() || !/^\d{6}$/.test(form.zipCode)) e.zipCode = '6-digit PIN required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [step])

  const handleNext = async () => {
    if (step === 0) {
      if (!validate()) return
      if (isNewAddress && isCustomerAuth) {
        setSavingAddress(true)
        try {
          await api.post('/users/me/addresses', form)
          if (refreshCustomer) await refreshCustomer()
        } catch (err) {
          console.error('Failed to save address', err)
        } finally {
          setSavingAddress(false)
        }
      }
      setStep(1)
    } else {
      setStep(s => s + 1)
    }
  }

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        resolve(true);
      };
      script.onerror = () => {
        resolve(false);
      };
      document.body.appendChild(script);
    });
  };

  const handlePlace = async () => {
    if (!isLPU && paymentMethod === 'COD') {
      addToast('Cash on Delivery is only available inside LPU Campus. Please select Online Payment.', 'error')
      setPaymentMethod('Razorpay')
      return
    }

    setPlacing(true)
    try {
      const payload = {
        items: items.map(i => ({ product: i._id, name: i.name, image: i.imageUrl || i.image, price: i.price, quantity: i.quantity })),
        shipping: { ...form, isLPU },
        isLPU,
        subtotal,
        shippingCost,
        total,
        paymentMethod
      }
      
      if (paymentMethod === 'Razorpay') {
        const res = await loadRazorpayScript();
        if (!res) {
          addToast("Razorpay SDK failed to load. Are you online?", 'error');
          setPlacing(false);
          return;
        }

        const result = await api.post('/orders/razorpay/create-order', { total });
        if (!result) {
          addToast("Server error. Please try again.", 'error');
          setPlacing(false);
          return;
        }

        const { amount, orderId, keyId, currency } = result.data;

        const options = {
          key: keyId,
          amount: amount,
          currency: currency,
          name: "Softtoi",
          description: "Purchase from Softtoi",
          order_id: orderId,
          handler: async function (response) {
            try {
              const verifyPayload = {
                ...payload,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
              };

              const verifyRes = await api.post('/orders/razorpay/verify-payment', verifyPayload);
              
              setOrder(verifyRes.data.order);
              if (!directBuyItem) clearCart();
              setStep(3);
              sendEmail(verifyRes.data.order);
            } catch (err) {
              addToast('Payment verification failed.', 'error');
            }
          },
          prefill: {
            name: `${form.firstName} ${form.lastName}`,
            email: form.email,
            contact: form.phone,
          },
          theme: {
            color: "#F8C8DC",
          },
        };

        const paymentObject = new window.Razorpay(options);
        paymentObject.on('payment.failed', function (response) {
          addToast(response.error.description, 'error');
        });
        paymentObject.open();

      } else {
        const res = await api.post('/orders', payload)
        setOrder(res.data)
        if (!directBuyItem) clearCart()
        setStep(3)
        sendEmail(res.data)
      }

    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to place order. Please try again.', 'error')
    } finally {
      setPlacing(false)
    }
  }

  const sendEmail = (orderData) => {
    const payload = {
      items: items.map(i => ({ product: i._id, name: i.name, image: i.imageUrl || i.image, price: i.price, quantity: i.quantity })),
      shipping: form, subtotal, shippingCost, total, paymentMethod
    }
    const itemsList = payload.items.map(i => `${i.name} × ${i.quantity} — ₹${(i.price * i.quantity).toLocaleString('en-IN')}`).join('\n')
    emailjs.send(
      import.meta.env.VITE_EMAILJS_SERVICE_ID,
      import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
      {
        to_email:   form.email,
        to_name:    `${form.firstName} ${form.lastName}`,
        order_id:   orderData.orderId,
        items_list: itemsList,
        subtotal:   `₹${subtotal.toLocaleString('en-IN')}`,
        shipping:   shippingCost === 0 ? 'FREE' : `₹${shippingCost}`,
        total:      `₹${total.toLocaleString('en-IN')}`,
        address:    `${form.address}, ${form.city}, ${form.state} - ${form.zipCode}`,
        phone:      form.phone,
      },
      import.meta.env.VITE_EMAILJS_PUBLIC_KEY
    ).then(() => console.log('✅ Order email sent'))
     .catch(err => console.error('❌ EmailJS error:', err))
  }

  const set = (k, v) => { setForm(f => ({ ...f, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  return (
    <div style={{ paddingTop: '70px', minHeight: '100vh', background: '#FFF6EC' }}>
<div className="page-container checkout-page" style={{ padding: '40px 1.5rem 64px' }}>

        {/* Success */}
        {step === 3 ? (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="checkout-success" style={{ textAlign: 'center', maxWidth: '480px', margin: '40px auto', background: '#fff', borderRadius: '24px', padding: '48px 32px', boxShadow: '0 4px 24px rgba(122,92,78,0.08)' }}>
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}>
              <CheckCircle size={72} color="#16a34a" style={{ margin: '0 auto 24px', display: 'block' }} />
            </motion.div>
            <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: '#7A5C4E', marginBottom: '8px' }}>Order Placed Successfully!</h2>
            <p style={{ color: '#9E7B6C', marginBottom: '16px' }}>Thank you for shopping with Softtoi ❤️</p>
            <div style={{ background: '#FFF6EC', borderRadius: '12px', padding: '16px', marginBottom: '28px' }}>
              <div style={{ fontSize: '0.8125rem', color: '#9E7B6C' }}>Order ID</div>
              <div style={{ fontWeight: 800, color: '#7A5C4E', fontSize: '1.1rem', marginBottom: '8px' }}>{order?.orderId}</div>
              <div style={{ fontWeight: 700, color: '#7A5C4E', fontSize: '1.25rem' }}>₹{order?.total?.toLocaleString('en-IN')}</div>
            </div>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/orders"><button className="btn-primary">View Orders</button></Link>
              <Link to="/products"><button className="btn-secondary">Continue Shopping</button></Link>
            </div>
          </motion.div>
        ) : (
          <>
            {/* Steps */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginBottom: '32px', flexWrap: 'wrap' }}>
              {STEPS.map((s, i) => (
                <div key={s} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <div style={{
                      width: '32px', height: '32px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontWeight: 700, fontSize: '0.875rem',
                      background: i <= step ? 'linear-gradient(135deg, #F8C8DC, #EED6C4)' : '#EED6C4',
                      color: '#7A5C4E',
                    }}>{i < step ? <CheckCircle size={16} /> : i + 1}</div>
                    <span style={{ fontSize: '0.875rem', fontWeight: i === step ? 700 : 500, color: i <= step ? '#7A5C4E' : '#C4A696' }}>{s}</span>
                  </div>
                  {i < STEPS.length - 1 && <ChevronRight size={16} color="#C4A696" />}
                </div>
              ))}
            </div>
            <div className="checkout-grid">

              {/* Main */}
              <div className="checkout-main" style={{ background: '#fff', borderRadius: '20px', padding: '28px', border: '1px solid rgba(248,200,220,0.2)' }}>
                {isCustomerAuth && (
                  <div style={{ marginBottom: '20px', background: 'linear-gradient(135deg, rgba(248,200,220,0.18), rgba(238,214,196,0.24))', border: '1px solid rgba(248,200,220,0.28)', borderRadius: '14px', padding: '12px 14px', color: '#7A5C4E', fontSize: '0.875rem', lineHeight: 1.6 }}>
                    Signed in as <strong style={{ wordBreak: 'break-all' }}>{customerUser?.email}</strong>. Your saved profile details are pre-filled here.
                  </div>
                )}
                {step === 0 && (
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '20px' }}>Shipping Information</h2>

                    {/* Delivery location toggle */}
                    <div className="delivery-toggles" style={{ display: 'grid', gap: '10px', marginBottom: '24px' }}>
                      <button
                        type="button"
                        onClick={() => setIsLPU(true)}
                        style={{
                          padding: '14px 12px', borderRadius: '14px', cursor: 'pointer', textAlign: 'left',
                          border: `2px solid ${isLPU ? '#C44569' : '#EED6C4'}`,
                          background: isLPU ? 'rgba(196,69,105,0.06)' : '#FFFBF8',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ fontSize: '1.1rem', marginBottom: '4px' }}>🎓</div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#7A5C4E' }}>Inside LPU Campus</div>
                        <div style={{ fontSize: '0.72rem', color: '#16a34a', fontWeight: 600, marginTop: '2px' }}>FREE Delivery</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsLPU(false)
                          setPaymentMethod('Razorpay')
                        }}
                        style={{
                          padding: '14px 12px', borderRadius: '14px', cursor: 'pointer', textAlign: 'left',
                          border: `2px solid ${!isLPU ? '#C44569' : '#EED6C4'}`,
                          background: !isLPU ? 'rgba(196,69,105,0.06)' : '#FFFBF8',
                          transition: 'all 0.2s',
                        }}
                      >
                        <div style={{ fontSize: '1.1rem', marginBottom: '4px' }}>🚚</div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: '#7A5C4E' }}>Outside LPU Campus</div>
                        <div style={{ fontSize: '0.72rem', color: '#C44569', fontWeight: 600, marginTop: '2px' }}>₹99 Delivery Charge</div>
                      </button>
                    </div>

                    {customerUser?.addresses && customerUser.addresses.length > 0 && !isNewAddress && (
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '16px', marginBottom: '24px' }}>
                        {customerUser.addresses.map(addr => (
                          <div key={addr._id} onClick={() => { setSelectedAddressId(addr._id); setForm(addr); setErrors({}); }} style={{ border: `2px solid ${selectedAddressId === addr._id ? '#C44569' : '#EED6C4'}`, background: selectedAddressId === addr._id ? 'rgba(196,69,105,0.04)' : '#fff', padding: '16px', borderRadius: '12px', cursor: 'pointer', transition: 'all 0.2s', position: 'relative' }}>
                            {selectedAddressId === addr._id && <CheckCircle size={20} color="#C44569" style={{ position: 'absolute', top: '16px', right: '16px' }} />}
                            <div style={{ fontWeight: 700, color: '#7A5C4E', marginBottom: '4px' }}>{addr.firstName} {addr.lastName}</div>
                            <div style={{ fontSize: '0.875rem', color: '#9E7B6C', lineHeight: 1.6 }}>
                              {addr.address}, {addr.city}, {addr.state} - {addr.zipCode}<br/>
                              {addr.phone}
                            </div>
                          </div>
                        ))}
                        <button type="button" onClick={() => {
                          setIsNewAddress(true);
                          setSelectedAddressId(null);
                          setForm({ ...empty, firstName: customerUser.fullName?.split(' ')[0] || '', lastName: customerUser.fullName?.split(' ').slice(1).join(' ') || '', email: customerUser.email || '', phone: customerUser.phone || '' });
                        }} style={{ padding: '16px', border: '2px dashed #EED6C4', borderRadius: '12px', background: 'transparent', color: '#C44569', fontWeight: 600, cursor: 'pointer' }}>
                          + Add a New Address
                        </button>
                      </div>
                    )}
                    
                    {isNewAddress && (
                      <>
                        {customerUser?.addresses && customerUser.addresses.length > 0 && (
                          <button type="button" onClick={() => { setIsNewAddress(false); if (customerUser.addresses.length > 0) { setSelectedAddressId(customerUser.addresses[0]._id); setForm(customerUser.addresses[0]); setErrors({}); } }} style={{ color: '#C44569', background: 'none', border: 'none', fontWeight: 600, marginBottom: '16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            ← Back to Saved Addresses
                          </button>
                        )}
                        <div className="checkout-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                          <F label="First Name" v={form.firstName} onChange={v => set('firstName', v)} err={errors.firstName} />
                          <F label="Last Name" v={form.lastName} onChange={v => set('lastName', v)} err={errors.lastName} />
                          <F label="Email" type="email" v={form.email} onChange={v => set('email', v)} err={errors.email} />
                          <F label="Phone" type="tel" v={form.phone} onChange={v => set('phone', v)} err={errors.phone} />
                          <div style={{ gridColumn: '1/-1' }}>
                            <F label="Address" v={form.address} onChange={v => set('address', v)} err={errors.address} />
                          </div>
                          <F label="City" v={form.city} onChange={v => set('city', v)} err={errors.city} />
                          <div>
                            <label className="form-label">State</label>
                            <select value={form.state} onChange={e => set('state', e.target.value)} className="form-input" style={{ appearance: 'auto' }}>
                              <option value="">Select State</option>
                              {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                            {errors.state && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.state}</span>}
                          </div>
                          <F label="PIN Code" v={form.zipCode} onChange={v => set('zipCode', v)} err={errors.zipCode} />
                        </div>
                      </>
                    )}
                    
                    <div style={{ gridColumn: '1/-1', marginTop: isNewAddress ? '16px' : '0' }}>
                      <label className="form-label">Order Notes (Optional)</label>
                      <textarea value={form.notes || ''} onChange={e => set('notes', e.target.value)} className="form-input" rows={3} placeholder="Any special instructions..." style={{ resize: 'vertical' }} />
                    </div>
                    
                    <button onClick={handleNext} disabled={savingAddress} className="btn-primary" style={{ marginTop: '24px', minWidth: '160px' }}>
                      {savingAddress ? 'Saving...' : 'Next: Review'}
                    </button>
                  </div>
                )}

                {step === 1 && (
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '24px' }}>Review Your Order</h2>
                    <div style={{ background: '#FFF6EC', borderRadius: '12px', padding: '16px', marginBottom: '20px' }}>
                      <div style={{ fontWeight: 700, color: '#7A5C4E', marginBottom: '10px', fontSize: '0.9375rem' }}>Shipping to</div>
                      <div style={{ fontSize: '0.875rem', color: '#9E7B6C', lineHeight: 1.8, wordBreak: 'break-word' }}>
                        {form.firstName} {form.lastName}<br />
                        {form.address}, {form.city}, {form.state} - {form.zipCode}<br />
                        <span style={{ wordBreak: 'break-all' }}>{form.email}</span> | {form.phone}
                      </div>
                    </div>
                    {items.map(item => (
                      <div key={item._id} style={{ display: 'flex', gap: '14px', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid rgba(238,214,196,0.4)' }}>
                        <img src={item.imageUrl || item.image} alt={item.name} style={{ width: '60px', height: '60px', borderRadius: '10px', objectFit: 'cover' }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: 600, color: '#7A5C4E', fontSize: '0.875rem' }}>{item.name}</div>
                          <div style={{ color: '#9E7B6C', fontSize: '0.75rem' }}>Qty: {item.quantity}</div>
                        </div>
                        <div style={{ fontWeight: 700, color: '#7A5C4E' }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
                      </div>
                    ))}
                    <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
                      <button onClick={() => setStep(0)} className="btn-secondary">← Back</button>
                      <button onClick={() => setStep(2)} className="btn-primary">Place Order →</button>
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#7A5C4E', marginBottom: '24px' }}>Payment Method</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                      <label style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: paymentMethod === 'Razorpay' ? 'rgba(248,200,220,0.1)' : '#FFF6EC', borderRadius: '16px', padding: '20px', border: `2px solid ${paymentMethod === 'Razorpay' ? '#C44569' : 'transparent'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
                        <input type="radio" name="payment" value="Razorpay" checked={paymentMethod === 'Razorpay'} onChange={() => setPaymentMethod('Razorpay')} style={{ marginTop: '2px', accentColor: '#C44569' }} />
                        <div>
                          <div style={{ fontWeight: 700, color: '#7A5C4E', marginBottom: '4px' }}>Online Payment (Razorpay)</div>
                          <div style={{ fontSize: '0.8125rem', color: '#9E7B6C', lineHeight: 1.6 }}>
                            Pay securely using UPI, Credit/Debit Cards, NetBanking, or Wallets.
                          </div>
                        </div>
                      </label>
                      {isLPU ? (
                        <label style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', background: paymentMethod === 'COD' ? 'rgba(248,200,220,0.1)' : '#FFF6EC', borderRadius: '16px', padding: '20px', border: `2px solid ${paymentMethod === 'COD' ? '#C44569' : 'transparent'}`, cursor: 'pointer', transition: 'all 0.2s' }}>
                          <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={() => setPaymentMethod('COD')} style={{ marginTop: '2px', accentColor: '#C44569' }} />
                          <div>
                            <div style={{ fontWeight: 700, color: '#7A5C4E', marginBottom: '4px' }}>Cash on Delivery (COD)</div>
                            <div style={{ fontSize: '0.8125rem', color: '#9E7B6C', lineHeight: 1.6 }}>
                              Pay in cash when your order arrives at your doorstep. Safe and convenient.
                            </div>
                          </div>
                        </label>
                      ) : (
                        <div style={{ background: '#FFF6EC', borderRadius: '16px', padding: '16px 20px', border: '1.5px dashed #EED6C4', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                          <div style={{ fontSize: '1.25rem', lineHeight: 1 }}>ℹ️</div>
                          <div>
                            <div style={{ fontWeight: 700, color: '#7A5C4E', fontSize: '0.875rem', marginBottom: '2px' }}>
                              Cash on Delivery (COD) is only available inside LPU Campus
                            </div>
                            <div style={{ fontSize: '0.8125rem', color: '#9E7B6C', lineHeight: 1.5 }}>
                              For all orders delivered outside LPU campus, only 100% secure Online Payment (UPI, Cards, NetBanking) is supported.
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
                      <button onClick={() => setStep(1)} className="btn-secondary">← Back</button>
                      <button onClick={handlePlace} disabled={placing} className="btn-primary">
                        {placing ? <><span className="animate-spin-slow" style={{ display: 'inline-block', marginRight: '4px' }}>⟳</span> Placing...</> : '✓ Confirm & Place Order'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Sidebar */}
              <div className="checkout-sidebar" style={{ background: '#fff', borderRadius: '20px', padding: '24px', border: '1px solid rgba(248,200,220,0.2)', position: 'sticky', top: '90px' }}>
                <h3 style={{ fontWeight: 800, color: '#7A5C4E', marginBottom: '16px' }}>Your Order</h3>
                {items.map(item => (
                  <div key={item._id} style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px' }}>
                    <img src={item.imageUrl || item.image} alt={item.name} style={{ width: '48px', height: '48px', borderRadius: '8px', objectFit: 'cover' }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: '0.8rem', color: '#7A5C4E', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                      <div style={{ fontSize: '0.75rem', color: '#9E7B6C' }}>× {item.quantity}</div>
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '0.875rem', color: '#7A5C4E' }}>₹{(item.price * item.quantity).toLocaleString('en-IN')}</div>
                  </div>
                ))}
                <div style={{ borderTop: '1px dashed rgba(238,214,196,0.8)', paddingTop: '12px', marginTop: '4px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontSize: '0.875rem', color: '#9E7B6C' }}>
                    <span>Subtotal</span><span>₹{subtotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.875rem', color: '#9E7B6C' }}>
                    <span>Shipping</span><span style={{ color: shippingCost === 0 ? '#16a34a' : '#7A5C4E' }}>{shippingCost === 0 ? 'FREE' : `₹${shippingCost}`}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 800, color: '#7A5C4E', fontSize: '1.05rem' }}>
                    <span>Total</span><span>₹{total.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <style>{`
        .delivery-toggles { grid-template-columns: 1fr 1fr; }
        @media(max-width:768px){
          .checkout-grid { grid-template-columns: minmax(0, 1fr) !important; }
          .checkout-form-grid { grid-template-columns: minmax(0, 1fr) !important; }
          .checkout-main { padding: 18px !important; }
          .checkout-sidebar { position: static !important; }
          .checkout-success { padding: 32px 18px !important; margin: 16px auto !important; }
          .checkout-page { padding: 24px 1rem 40px !important; }
          .delivery-toggles { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}

function F({ label, v, onChange, err, type = 'text' }) {
  return (
    <div>
      <label className="form-label">{label}</label>
      <input type={type} value={v} onChange={e => onChange(e.target.value)} className="form-input" style={err ? { borderColor: '#fca5a5' } : {}} />
      {err && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{err}</span>}
    </div>
  )
}
