import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import SeoHead from '../components/SeoHead';

export default function CheckoutPage() {
  const { cart, fetchCart } = useCart();
  const { user } = useAuth();
  const { settings } = useSettings();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customerName: user?.fullName || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    deliveryAddress: '',
    puneArea: 'Kothrud',
    pincode: '',
    deliveryOption: 'DOORSTEP_INSTALLATION',
    paymentMethod: 'COD',
    couponCode: '',
    orderNotes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const codEnabled = settings.cod_enabled !== 'false';
  const puneAreas = (settings.delivery_areas || 'Kothrud, Wakad, Hinjewadi, Baner, Aundh, Viman Nagar, Hadapsar, Kharadi, Shivajinagar, Pimpri-Chinchwad')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/public/orders/checkout', form);
      const { order, razorpay } = res.data;

      if (razorpay && window.Razorpay) {
        const options = {
          key: razorpay.keyId,
          amount: razorpay.amount,
          currency: razorpay.currency,
          name: settings.business_name || 'BatteryWala Pune',
          description: `Order ${order.orderNumber}`,
          order_id: razorpay.razorpayOrderId,
          handler: async (rzpRes) => {
            try {
              await api.post('/public/payments/razorpay/verify', {
                razorpayOrderId: rzpRes.razorpay_order_id,
                razorpayPaymentId: rzpRes.razorpay_payment_id,
                razorpaySignature: rzpRes.razorpay_signature,
              });
              await fetchCart();
              navigate(`/order-confirmation/${order.orderNumber}`);
            } catch (verErr) {
              setError(verErr.response?.data?.message || 'Payment verification failed');
            }
          },
          prefill: {
            name: form.customerName,
            email: form.customerEmail,
            contact: form.customerPhone,
          },
          theme: { color: '#0B1F3A' },
        };
        const rzp = new window.Razorpay(options);
        rzp.open();
      } else {
        await fetchCart();
        navigate(`/order-confirmation/${order.orderNumber}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Checkout failed. Please verify your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.items?.length === 0) {
    return (
      <div className="container py-5 text-center">
        <h4>Your cart is empty</h4>
        <button className="btn btn-bw-primary mt-3" onClick={() => navigate('/shop')}>
          Shop Batteries
        </button>
      </div>
    );
  }

  return (
    <>
      <SeoHead title="Checkout" canonicalPath="/checkout" />
      <div className="container py-5">
        <h1 className="h3 mb-4">Checkout</h1>
        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="bw-card p-4 mb-4">
                <h5 className="mb-3">Customer &amp; Delivery Details</h5>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Full Name *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={form.customerName}
                      onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Mobile Number *</label>
                    <input
                      type="tel"
                      className="form-control"
                      required
                      pattern="[0-9]{10,13}"
                      value={form.customerPhone}
                      onChange={(e) => setForm({ ...form, customerPhone: e.target.value })}
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold">Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={form.customerEmail}
                      onChange={(e) => setForm({ ...form, customerEmail: e.target.value })}
                    />
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Pune Area *</label>
                    <select
                      className="form-select"
                      required
                      value={form.puneArea}
                      onChange={(e) => setForm({ ...form, puneArea: e.target.value })}
                    >
                      {puneAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                      <option value="Other Pune Area">Other Pune Area</option>
                    </select>
                  </div>
                  <div className="col-md-3">
                    <label className="form-label small fw-semibold">Pincode *</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      pattern="[0-9]{6}"
                      placeholder="411038"
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Complete Address *</label>
                    <textarea
                      rows="2"
                      className="form-control"
                      required
                      value={form.deliveryAddress}
                      onChange={(e) => setForm({ ...form, deliveryAddress: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold">Order Notes (Optional)</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Vehicle model, landmark, preferred slot..."
                      value={form.orderNotes}
                      onChange={(e) => setForm({ ...form, orderNotes: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              <div className="bw-card p-4 mb-4">
                <h5 className="mb-3">Delivery Option</h5>
                <div className="d-flex flex-column gap-2">
                  {[
                    { value: 'DOORSTEP_DELIVERY', label: 'Doorstep Delivery' },
                    { value: 'DOORSTEP_INSTALLATION', label: 'Doorstep Delivery with Installation' },
                    { value: 'SHOP_PICKUP', label: 'Shop Pickup (Pune Store)' },
                  ].map((opt) => (
                    <label key={opt.value} className="form-check border rounded p-3 mb-0 cursor-pointer">
                      <input
                        className="form-check-input me-2"
                        type="radio"
                        name="deliveryOption"
                        value={opt.value}
                        checked={form.deliveryOption === opt.value}
                        onChange={(e) => setForm({ ...form, deliveryOption: e.target.value })}
                      />
                      <span className="fw-semibold">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="bw-card p-4">
                <h5 className="mb-3">Payment Method</h5>
                <div className="d-flex flex-column gap-2">
                  <label className="form-check border rounded p-3 mb-0">
                    <input
                      className="form-check-input me-2"
                      type="radio"
                      name="paymentMethod"
                      value="RAZORPAY"
                      checked={form.paymentMethod === 'RAZORPAY'}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    />
                    <span className="fw-semibold">Online Payment (Razorpay / UPI / Cards / NetBanking)</span>
                  </label>
                  {codEnabled && (
                    <label className="form-check border rounded p-3 mb-0">
                      <input
                        className="form-check-input me-2"
                        type="radio"
                        name="paymentMethod"
                        value="COD"
                        checked={form.paymentMethod === 'COD'}
                        onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                      />
                      <span className="fw-semibold">Cash on Delivery</span>
                    </label>
                  )}
                  <label className="form-check border rounded p-3 mb-0">
                    <input
                      className="form-check-input me-2"
                      type="radio"
                      name="paymentMethod"
                      value="PAY_AT_SHOP"
                      checked={form.paymentMethod === 'PAY_AT_SHOP'}
                      onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                    />
                    <span className="fw-semibold">Pay at Shop</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="col-lg-4">
              <div className="bw-card p-4">
                <h5 className="mb-3">Order Summary</h5>
                {cart.items.map((item) => (
                  <div key={item.id} className="d-flex justify-content-between small mb-2">
                    <span>
                      {item.name} &times; {item.quantity}
                      {item.withExchange && <span className="badge bg-success ms-1">Exchange</span>}
                    </span>
                    <span className="fw-semibold">₹{Number(item.lineTotal).toLocaleString('en-IN')}</span>
                  </div>
                ))}
                {Number(cart.exchangeSavings) > 0 && (
                  <div className="d-flex justify-content-between small text-success fw-semibold mb-2">
                    <span>Old Battery Exchange Savings</span>
                    <span>-₹{Number(cart.exchangeSavings).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <hr />
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Coupon Code (Optional)</label>
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Enter coupon code"
                    value={form.couponCode}
                    onChange={(e) => setForm({ ...form, couponCode: e.target.value })}
                  />
                </div>
                <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                  <span>Estimated Total</span>
                  <span>₹{Number(cart.payableSubtotal ?? cart.subtotal).toLocaleString('en-IN')}</span>
                </div>
                <button type="submit" disabled={submitting} className="btn btn-bw-accent w-100 py-2">
                  {submitting ? 'Processing...' : 'Place Order'}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </>
  );
}
