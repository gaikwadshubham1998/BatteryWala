import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Percent, Copy, Check, ArrowRight } from 'lucide-react';
import { fetchPublicWithCache, resolveAssetUrl } from '../services/api';
import SeoHead from '../components/SeoHead';

export default function OffersPage() {
  const [offers, setOffers] = useState([]);
  const [copiedCode, setCopiedCode] = useState('');

  useEffect(() => {
    fetchPublicWithCache('offers', '/public/offers', (data) => setOffers(data || [])).catch(() => {});
  }, []);

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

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
                <div className="bw-card bw-card-hover overflow-hidden h-100 d-flex flex-column">
                  {offer.bannerUrl && (
                    <img
                      src={resolveAssetUrl(offer.bannerUrl)}
                      alt={offer.title}
                      className="w-100"
                      style={{ height: '165px', objectFit: 'cover' }}
                    />
                  )}
                  <div className="p-4 d-flex flex-column flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <span className="badge bg-bw-yellow text-bw-navy fw-bold">
                        {offer.discountType === 'PERCENTAGE' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                      </span>
                      <span className="small text-muted">Valid till {offer.expiryDate}</span>
                    </div>
                    <h5 className="fw-bold">{offer.title}</h5>
                    <p className="small text-muted flex-grow-1">{offer.description}</p>
                    <div className="mt-auto">
                      {offer.couponCode && (
                        <button
                          type="button"
                          onClick={() => copyCode(offer.couponCode)}
                          className="btn btn-sm btn-light border w-100 fw-bold text-bw-navy mb-2 d-flex align-items-center justify-content-center gap-1"
                        >
                          {copiedCode === offer.couponCode ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                          {copiedCode === offer.couponCode ? 'Copied!' : `Code: ${offer.couponCode}`}
                        </button>
                      )}
                      <Link to="/shop" className="btn btn-sm btn-bw-primary w-100">
                        Shop Now <ArrowRight size={14} className="ms-1" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
