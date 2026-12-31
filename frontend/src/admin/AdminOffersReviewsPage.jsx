import { useEffect, useState } from 'react';
import { Trash2, Edit, Upload } from 'lucide-react';
import api, { normalizeImageUrl, resolveAssetUrl } from '../services/api';

const EMPTY_OFFER = {
  title: '',
  bannerUrl: '',
  description: '',
  discountType: 'PERCENTAGE',
  discountValue: 10,
  couponCode: '',
  startDate: new Date().toISOString().split('T')[0],
  expiryDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
  applicableProductIds: '',
  active: true,
};

export default function AdminOffersReviewsPage() {
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [products, setProducts] = useState([]);
  const [offerForm, setOfferForm] = useState(EMPTY_OFFER);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const [revForm, setRevForm] = useState({
    customerName: '', location: 'Pune', rating: 5, comment: '', approved: true, featured: true,
  });

  const loadAll = async () => {
    const [oRes, rRes, pRes] = await Promise.all([
      api.get('/admin/offers'),
      api.get('/admin/reviews'),
      api.get('/admin/products?size=200'),
    ]);
    setOffers(oRes.data || []);
    setReviews(rRes.data || []);
    setProducts(pRes.data?.content || []);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'offers');
      const res = await api.post('/admin/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setOfferForm((prev) => ({ ...prev, bannerUrl: res.data.url }));
    } finally {
      setUploadingBanner(false);
    }
  };

  const selectedProdIds = (offerForm.applicableProductIds || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const toggleProductForOffer = (idStr) => {
    const next = selectedProdIds.includes(idStr)
      ? selectedProdIds.filter((x) => x !== idStr)
      : [...selectedProdIds, idStr];
    setOfferForm((prev) => ({ ...prev, applicableProductIds: next.join(',') }));
  };

  const saveOffer = async (e) => {
    e.preventDefault();
    const payload = {
      ...offerForm,
      bannerUrl: normalizeImageUrl(offerForm.bannerUrl),
      discountValue: Number(offerForm.discountValue),
    };
    if (editingOfferId) {
      await api.put(`/admin/offers/${editingOfferId}`, payload);
      setEditingOfferId(null);
    } else {
      await api.post('/admin/offers', payload);
    }
    setOfferForm(EMPTY_OFFER);
    loadAll();
  };

  const startEditOffer = (o) => {
    setEditingOfferId(o.id);
    setOfferForm({
      title: o.title || '',
      bannerUrl: o.bannerUrl || '',
      description: o.description || '',
      discountType: o.discountType || 'PERCENTAGE',
      discountValue: o.discountValue || 0,
      couponCode: o.couponCode || '',
      startDate: o.startDate || new Date().toISOString().split('T')[0],
      expiryDate: o.expiryDate || new Date().toISOString().split('T')[0],
      applicableProductIds: o.applicableProductIds || '',
      active: o.active ?? true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleOfferActive = async (o) => {
    await api.put(`/admin/offers/${o.id}`, { ...o, active: !o.active });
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
        <div className="col-lg-7">
          <div className="admin-card p-3 p-md-4">
            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
              <h5 className="mb-0">{editingOfferId ? 'Edit Promotional Offer' : 'Create Promotional Offer'}</h5>
              {editingOfferId && (
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => { setEditingOfferId(null); setOfferForm(EMPTY_OFFER); }}
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <form onSubmit={saveOffer} className="row g-2 mb-4">
              <div className="col-12">
                <input type="text" className="form-control form-control-sm" placeholder="Offer title (e.g. Monsoon Battery Exchange Offer) *" required value={offerForm.title} onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })} />
              </div>
              <div className="col-md-4">
                <select className="form-select form-select-sm" value={offerForm.discountType} onChange={(e) => setOfferForm({ ...offerForm, discountType: e.target.value })}>
                  <option value="PERCENTAGE">% Off</option>
                  <option value="FLAT">Flat ₹ Off</option>
                </select>
              </div>
              <div className="col-md-4">
                <input type="number" className="form-control form-control-sm" placeholder="Discount Value" required value={offerForm.discountValue} onChange={(e) => setOfferForm({ ...offerForm, discountValue: e.target.value })} />
              </div>
              <div className="col-md-4">
                <input type="text" className="form-control form-control-sm" placeholder="Coupon Code (e.g. PUNE10)" value={offerForm.couponCode} onChange={(e) => setOfferForm({ ...offerForm, couponCode: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small mb-0 text-muted">Start Date</label>
                <input type="date" className="form-control form-control-sm" required value={offerForm.startDate} onChange={(e) => setOfferForm({ ...offerForm, startDate: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small mb-0 text-muted">Expiry Date</label>
                <input type="date" className="form-control form-control-sm" required value={offerForm.expiryDate} onChange={(e) => setOfferForm({ ...offerForm, expiryDate: e.target.value })} />
              </div>

              <div className="col-12">
                <div className="input-group input-group-sm">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Offer Banner URL or Google Drive Link (Optional)"
                    value={offerForm.bannerUrl}
                    onChange={(e) => setOfferForm({ ...offerForm, bannerUrl: e.target.value })}
                  />
                  <label className="btn btn-outline-secondary mb-0 d-flex align-items-center gap-1">
                    <Upload size={13} /> {uploadingBanner ? '...' : 'Upload'}
                    <input type="file" accept="image/*" hidden onChange={handleBannerUpload} />
                  </label>
                </div>
                {offerForm.bannerUrl && (
                  <img src={resolveAssetUrl(offerForm.bannerUrl)} alt="Banner preview" className="mt-2 rounded border" style={{ maxHeight: '70px' }} />
                )}
              </div>

              <div className="col-12">
                <textarea rows="2" className="form-control form-control-sm" placeholder="Offer Description *" required value={offerForm.description} onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })} />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold mb-1">
                  Applicable Products (Leave unchecked for Storewide Offer &bull; {selectedProdIds.length} selected)
                </label>
                <div className="border rounded p-2" style={{ maxHeight: '110px', overflowY: 'auto' }}>
                  {products.map((p) => {
                    const idStr = String(p.id);
                    return (
                      <label key={p.id} className="form-check form-check-inline small me-3">
                        <input
                          type="checkbox"
                          className="form-check-input"
                          checked={selectedProdIds.includes(idStr)}
                          onChange={() => toggleProductForOffer(idStr)}
                        />
                        <span>{p.name}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="col-12 d-flex justify-content-between align-items-center mt-2">
                <label className="form-check small mb-0">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={offerForm.active}
                    onChange={(e) => setOfferForm({ ...offerForm, active: e.target.checked })}
                  />
                  <span>Active on Customer Site</span>
                </label>
                <button type="submit" className="btn btn-sm btn-bw-primary px-4">
                  {editingOfferId ? 'Update Offer' : 'Create Offer'}
                </button>
              </div>
            </form>

            <h6 className="small fw-bold mb-2">All Offers ({offers.length})</h6>
            <ul className="list-group list-group-flush small">
              {offers.map((o) => (
                <li key={o.id} className="list-group-item bg-transparent px-0 d-flex flex-wrap justify-content-between align-items-start gap-2">
                  <div>
                    <span className={`badge me-2 ${o.active ? 'bg-success' : 'bg-secondary'}`}>
                      {o.active ? 'Active' : 'Inactive'}
                    </span>
                    <strong>{o.title}</strong> ({o.discountValue}{o.discountType === 'PERCENTAGE' ? '%' : '₹'})
                    {o.couponCode && <span className="badge bg-light text-dark border ms-2">{o.couponCode}</span>}
                    <div className="text-muted">Valid: {o.startDate} to {o.expiryDate}</div>
                  </div>
                  <div className="d-flex gap-1 flex-shrink-0">
                    <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => toggleOfferActive(o)}>
                      {o.active ? 'Pause' : 'Activate'}
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => startEditOffer(o)}>
                      <Edit size={14} />
                    </button>
                    <button type="button" className="btn btn-sm btn-outline-danger" onClick={async () => { await api.delete(`/admin/offers/${o.id}`); loadAll(); }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="admin-card p-3 p-md-4">
            <h5 className="mb-3">Customer Testimonials</h5>
            <form onSubmit={createReview} className="row g-2 mb-3">
              <div className="col-12 col-sm-5">
                <input type="text" className="form-control form-control-sm" placeholder="Customer Name *" required value={revForm.customerName} onChange={(e) => setRevForm({ ...revForm, customerName: e.target.value })} />
              </div>
              <div className="col-7 col-sm-4">
                <input type="text" className="form-control form-control-sm" placeholder="Locality (e.g. Kothrud)" value={revForm.location} onChange={(e) => setRevForm({ ...revForm, location: e.target.value })} />
              </div>
              <div className="col-5 col-sm-3">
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
