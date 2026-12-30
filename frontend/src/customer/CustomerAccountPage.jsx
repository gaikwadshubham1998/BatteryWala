import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SeoHead from '../components/SeoHead';

export default function CustomerAccountPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('orders');
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [warranty, setWarranty] = useState([]);
  const [addresses, setAddresses] = useState([]);

  const [newAddr, setNewAddr] = useState({
    label: 'Home', recipientName: '', phone: '', addressLine1: '', area: '', pincode: '',
  });

  const loadAll = async () => {
    const [p, o, b, w, a] = await Promise.all([
      api.get('/customer/profile'),
      api.get('/customer/orders'),
      api.get('/customer/bookings'),
      api.get('/customer/warranty'),
      api.get('/customer/addresses'),
    ]);
    setProfile(p.data);
    setOrders(o.data || []);
    setBookings(b.data || []);
    setWarranty(w.data || []);
    setAddresses(a.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addAddress = async (e) => {
    e.preventDefault();
    await api.post('/customer/addresses', newAddr);
    setNewAddr({ label: 'Home', recipientName: '', phone: '', addressLine1: '', area: '', pincode: '' });
    loadAll();
  };

  return (
    <>
      <SeoHead title="My Account" canonicalPath="/account" />
      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <div>
            <h1 className="h3 mb-0">My Account</h1>
            {profile && <div className="small text-muted">{profile.fullName} &bull; {profile.phone}</div>}
          </div>
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={() => { logout(); navigate('/'); }}
          >
            Sign Out
          </button>
        </div>

        <ul className="nav nav-tabs mb-4">
          {[
            { id: 'orders', label: `Orders (${orders.length})` },
            { id: 'bookings', label: `Service Bookings (${bookings.length})` },
            { id: 'warranty', label: `Warranty Claims (${warranty.length})` },
            { id: 'addresses', label: `Saved Addresses (${addresses.length})` },
          ].map((t) => (
            <li key={t.id} className="nav-item">
              <button
                type="button"
                className={`nav-link ${tab === t.id ? 'active fw-bold' : ''}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            </li>
          ))}
        </ul>

        {tab === 'orders' && (
          <div className="bw-card p-3">
            {orders.length === 0 ? (
              <div className="text-center py-4 text-muted">No orders placed yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm small mb-0">
                  <thead>
                    <tr><th>Order #</th><th>Date</th><th>Total</th><th>Payment</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-bold">{o.orderNumber}</td>
                        <td>{new Date(o.createdAt).toLocaleDateString('en-IN')}</td>
                        <td>₹{Number(o.totalAmount).toLocaleString('en-IN')}</td>
                        <td>{o.paymentMethod} ({o.paymentStatus})</td>
                        <td><span className="badge bg-bw-navy">{o.orderStatus}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'bookings' && (
          <div className="bw-card p-3">
            {bookings.length === 0 ? (
              <div className="text-center py-4 text-muted">No service bookings yet.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm small mb-0">
                  <thead>
                    <tr><th>Booking #</th><th>Service</th><th>Schedule</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="fw-bold">{b.bookingNumber}</td>
                        <td>{b.serviceName}</td>
                        <td>{b.preferredDate} ({b.preferredTime})</td>
                        <td><span className="badge bg-bw-navy">{b.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'warranty' && (
          <div className="bw-card p-3">
            {warranty.length === 0 ? (
              <div className="text-center py-4 text-muted">No warranty claims submitted.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-sm small mb-0">
                  <thead>
                    <tr><th>Claim #</th><th>Battery</th><th>Serial #</th><th>Status</th></tr>
                  </thead>
                  <tbody>
                    {warranty.map((w) => (
                      <tr key={w.id}>
                        <td className="fw-bold">{w.claimNumber}</td>
                        <td>{w.productBrand} {w.batteryModel}</td>
                        <td>{w.serialNumber}</td>
                        <td><span className="badge bg-bw-navy">{w.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {tab === 'addresses' && (
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="bw-card p-3">
                <h6>Saved Addresses</h6>
                {addresses.map((a) => (
                  <div key={a.id} className="border rounded p-2 mb-2 small d-flex justify-content-between">
                    <div>
                      <strong>{a.label}</strong> &bull; {a.recipientName} ({a.phone})<br />
                      {a.addressLine1}, {a.area}, Pune - {a.pincode}
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger align-self-start"
                      onClick={async () => { await api.delete(`/customer/addresses/${a.id}`); loadAll(); }}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-lg-6">
              <div className="bw-card p-3">
                <h6>Add New Address</h6>
                <form onSubmit={addAddress} className="row g-2">
                  <div className="col-6">
                    <input type="text" className="form-control form-control-sm" placeholder="Recipient Name *" required value={newAddr.recipientName} onChange={(e) => setNewAddr({ ...newAddr, recipientName: e.target.value })} />
                  </div>
                  <div className="col-6">
                    <input type="tel" className="form-control form-control-sm" placeholder="Phone *" required value={newAddr.phone} onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <input type="text" className="form-control form-control-sm" placeholder="Address Line *" required value={newAddr.addressLine1} onChange={(e) => setNewAddr({ ...newAddr, addressLine1: e.target.value })} />
                  </div>
                  <div className="col-6">
                    <input type="text" className="form-control form-control-sm" placeholder="Pune Area *" required value={newAddr.area} onChange={(e) => setNewAddr({ ...newAddr, area: e.target.value })} />
                  </div>
                  <div className="col-6">
                    <input type="text" className="form-control form-control-sm" placeholder="Pincode *" required value={newAddr.pincode} onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-sm btn-bw-primary">Save Address</button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
