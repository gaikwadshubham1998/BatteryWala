import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../services/api';

export default function AdminOffersReviewsPage() {
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [offerForm, setOfferForm] = useState({
    title: '', description: '', discountType: 'PERCENTAGE', discountValue: 10,
    couponCode: '', startDate: new Date().toISOString().split('T')[0],
    expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0], active: true,
  });
  const [revForm, setRevForm] = useState({
    customerName: '', location: 'Pune', rating: 5, comment: '', approved: true, featured: true,
  });

  const loadAll = async () => {
    const [oRes, rRes] = await Promise.all([api.get('/admin/offers'), api.get('/admin/reviews')]);
    setOffers(oRes.data || []);
    setReviews(rRes.data || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const createOffer = async (e) => {
    e.preventDefault();
    await api.post('/admin/offers', offerForm);
    setOfferForm({ ...offerForm, title: '', description: '', couponCode: '' });
    loadAll();
  };

  const createReview = async (e) => {
    e.preventDefault();
    await api.post('/admin/reviews', revForm);
    setRevForm({ customerName: '', location: 'Pune', rating: 5, comment: '', approved: true, featured: true });
    loadAll();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Offers &amp; Customer Reviews</h2>
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="admin-card p-4">
            <h5 className="mb-3">Promotional Offers</h5>
            <form onSubmit={createOffer} className="row g-2 mb-3">
              <div className="col-12">
                <input type="text" className="form-control form-control-sm" placeholder="Offer title *" required value={offerForm.title} onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })} />
              </div>
              <div className="col-4">
                <select className="form-select form-select-sm" value={offerForm.discountType} onChange={(e) => setOfferForm({ ...offerForm, discountType: e.target.value })}>
                  <option value="PERCENTAGE">% Off</option>
                  <option value="FLAT">Flat ₹ Off</option>
                </select>
              </div>
              <div className="col-4">
                <input type="number" className="form-control form-control-sm" required value={offerForm.discountValue} onChange={(e) => setOfferForm({ ...offerForm, discountValue: e.target.value })} />
              </div>
              <div className="col-4">
                <input type="text" className="form-control form-control-sm" placeholder="Coupon Code" value={offerForm.couponCode} onChange={(e) => setOfferForm({ ...offerForm, couponCode: e.target.value })} />
              </div>
              <div className="col-6">
                <input type="date" className="form-control form-control-sm" required value={offerForm.startDate} onChange={(e) => setOfferForm({ ...offerForm, startDate: e.target.value })} />
              </div>
              <div className="col-6">
                <input type="date" className="form-control form-control-sm" required value={offerForm.expiryDate} onChange={(e) => setOfferForm({ ...offerForm, expiryDate: e.target.value })} />
              </div>
              <div className="col-12">
                <input type="text" className="form-control form-control-sm" placeholder="Description" value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-sm btn-bw-primary">Create Offer</button>
              </div>
            </form>
            <ul className="list-group list-group-flush small">
              {offers.map((o) => (
                <li key={o.id} className="list-group-item bg-transparent px-0 d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{o.title}</strong> ({o.discountValue}{o.discountType === 'PERCENTAGE' ? '%' : '₹'})
                    <div className="text-muted">Expires: {o.expiryDate}</div>
                  </div>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await api.delete(`/admin/offers/${o.id}`); loadAll(); }}>
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="admin-card p-4">
            <h5 className="mb-3">Customer Testimonials</h5>
            <form onSubmit={createReview} className="row g-2 mb-3">
              <div className="col-5">
                <input type="text" className="form-control form-control-sm" placeholder="Customer Name *" required value={revForm.customerName} onChange={(e) => setRevForm({ ...revForm, customerName: e.target.value })} />
              </div>
              <div className="col-4">
                <input type="text" className="form-control form-control-sm" placeholder="Locality (e.g. Kothrud)" value={revForm.location} onChange={(e) => setRevForm({ ...revForm, location: e.target.value })} />
              </div>
              <div className="col-3">
                <select className="form-select form-select-sm" value={revForm.rating} onChange={(e) => setRevForm({ ...revForm, rating: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} Stars</option>)}
                </select>
              </div>
              <div className="col-12">
                <textarea rows="2" className="form-control form-control-sm" placeholder="Review comment *" required value={revForm.comment} onChange={(e) => setRevForm({ ...revForm, comment: e.target.value })} />
              </div>
              <div className="col-12">
                <button type="submit" className="btn btn-sm btn-bw-primary">Add Review</button>
              </div>
            </form>
            <ul className="list-group list-group-flush small">
              {reviews.map((r) => (
                <li key={r.id} className="list-group-item bg-transparent px-0 d-flex justify-content-between align-items-center">
                  <div>
                    <strong>{r.customerName}</strong> ({r.location}) - {r.rating}&#9733;
                    <div className="text-muted">{r.comment}</div>
                  </div>
                  <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await api.delete(`/admin/reviews/${r.id}`); loadAll(); }}>
                    <Trash2 size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
