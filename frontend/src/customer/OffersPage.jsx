import { useEffect, useState } from 'react';
import { Percent } from 'lucide-react';
import api from '../services/api';
import SeoHead from '../components/SeoHead';

export default function OffersPage() {
  const [offers, setOffers] = useState([]);

  useEffect(() => {
    api.get('/public/offers').then((res) => setOffers(res.data || [])).catch(() => setOffers([]));
  }, []);

  return (
    <>
      <SeoHead title="Battery Deals & Promotional Offers in Pune" canonicalPath="/offers" />
      <div className="bg-bw-navy text-white py-4">
        <div className="container">
          <div className="d-flex align-items-center gap-2 text-bw-yellow small fw-bold mb-1">
            <Percent size={16} /> SPECIAL DEALS
          </div>
          <h1 className="h2 text-white mb-0">Active Promotional Offers</h1>
        </div>
      </div>

      <div className="container py-5">
        {offers.length === 0 ? (
          <div className="bw-card p-5 text-center text-muted">
            No active promotional offers at the moment. Check back soon!
          </div>
        ) : (
          <div className="row g-4">
            {offers.map((offer) => (
              <div key={offer.id} className="col-md-4">
                <div className="bw-card p-4 h-100">
                  <span className="badge bg-bw-yellow text-bw-navy fw-bold mb-2">
                    {offer.discountType === 'PERCENTAGE' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                  </span>
                  <h5 className="fw-bold">{offer.title}</h5>
                  <p className="small text-muted">{offer.description}</p>
                  <div className="small text-muted mb-2">Valid until: {offer.expiryDate}</div>
                  {offer.couponCode && (
                    <div className="bg-bw-light border p-2 rounded text-center fw-bold text-bw-navy">
                      Use Code: {offer.couponCode}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
