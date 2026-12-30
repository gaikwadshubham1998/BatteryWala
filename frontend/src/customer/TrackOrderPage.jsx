import { useState } from 'react';
import { Search, Package, Wrench } from 'lucide-react';
import api from '../services/api';
import SeoHead from '../components/SeoHead';

export default function TrackOrderPage() {
  const [type, setType] = useState('order');
  const [refNumber, setRefNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const endpoint = type === 'order'
        ? `/public/orders/track?orderNumber=${encodeURIComponent(refNumber.trim())}&phone=${encodeURIComponent(phone.trim())}`
        : `/public/bookings/track?bookingNumber=${encodeURIComponent(refNumber.trim())}&phone=${encodeURIComponent(phone.trim())}`;
      const res = await api.get(endpoint);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'No matching record found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead title="Track Order or Service Booking" canonicalPath="/track-order" />
      <div className="container py-5">
        <div className="bw-card p-4 p-md-5 mx-auto" style={{ maxWidth: '680px' }}>
          <h1 className="h3 mb-2">Track Your Order or Service Booking</h1>
          <p className="text-muted small mb-4">
            Enter your reference number and the 10-digit mobile number used during checkout or booking.
          </p>

          <div className="btn-group w-100 mb-3">
            <button
              type="button"
              className={`btn btn-sm d-flex align-items-center justify-content-center gap-1 ${type === 'order' ? 'btn-bw-primary' : 'btn-outline-secondary'}`}
              onClick={() => { setType('order'); setResult(null); setError(''); }}
            >
              <Package size={15} /> Track Order
            </button>
            <button
              type="button"
              className={`btn btn-sm d-flex align-items-center justify-content-center gap-1 ${type === 'booking' ? 'btn-bw-primary' : 'btn-outline-secondary'}`}
              onClick={() => { setType('booking'); setResult(null); setError(''); }}
            >
              <Wrench size={15} /> Track Service Booking
            </button>
          </div>

          <form onSubmit={handleTrack} className="row g-2 mb-3">
            <div className="col-md-6">
              <input
                type="text"
                className="form-control"
                placeholder={type === 'order' ? 'Order # (e.g. BW-ORD-1234ABCD)' : 'Booking # (e.g. BW-SRV-1234ABCD)'}
                required
                value={refNumber}
                onChange={(e) => setRefNumber(e.target.value)}
              />
            </div>
            <div className="col-md-6">
              <input
                type="tel"
                className="form-control"
                placeholder="10-digit Mobile Number"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="col-12 mt-2">
              <button type="submit" disabled={loading} className="btn btn-bw-accent w-100">
                <Search size={16} className="me-1" /> {loading ? 'Searching...' : 'Check Status'}
              </button>
            </div>
          </form>

          {error && <div className="alert alert-warning small">{error}</div>}

          {result && (
            <div className="bg-bw-light border rounded-3 p-4 small">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>
                  <div className="text-muted">Reference Number</div>
                  <div className="fw-bold fs-5 text-bw-navy">{result.orderNumber || result.bookingNumber}</div>
                </div>
                <span className="badge bg-bw-navy fs-6 px-3 py-2">{result.orderStatus || result.status}</span>
              </div>

              {result.items ? (
                <>
                  <div className="row g-2 mb-3">
                    <div className="col-6"><strong>Customer:</strong> {result.customerName}</div>
                    <div className="col-6"><strong>Area:</strong> {result.puneArea} ({result.pincode})</div>
                    <div className="col-6"><strong>Payment:</strong> {result.paymentMethod} ({result.paymentStatus})</div>
                    <div className="col-6"><strong>Delivery:</strong> {result.deliveryOption}</div>
                  </div>
                  <div className="border-top pt-2 mb-2 fw-bold">Items Ordered</div>
                  {result.items.map((item, idx) => (
                    <div key={idx} className="d-flex justify-content-between py-1">
                      <span>{item.productName} &times; {item.quantity}</span>
                      <span className="fw-semibold">₹{Number(item.lineTotal).toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                  <hr />
                  <div className="d-flex justify-content-between fw-bold fs-6 text-bw-navy">
                    <span>Total Amount</span>
                    <span>₹{Number(result.totalAmount).toLocaleString('en-IN')}</span>
                  </div>
                </>
              ) : (
                <div className="row g-2">
                  <div className="col-6"><strong>Customer:</strong> {result.customerName}</div>
                  <div className="col-6"><strong>Service:</strong> {result.serviceName}</div>
                  <div className="col-6"><strong>Date &amp; Slot:</strong> {result.preferredDate} ({result.preferredTime})</div>
                  <div className="col-6"><strong>Area:</strong> {result.area}</div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
