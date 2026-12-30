import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ShoppingCart, Zap, MessageCircle, ShieldCheck, Truck, CheckCircle2 } from 'lucide-react';
import api, { getProductImageUrl, resolveAssetUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useSettings } from '../context/SettingsContext';
import SeoHead from '../components/SeoHead';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { settings } = useSettings();

  const [product, setProduct] = useState(null);
  const [offers, setOffers] = useState([]);
  const [exchangeRates, setExchangeRates] = useState([]);
  const [withExchange, setWithExchange] = useState(false);
  const [selectedImage, setSelectedImage] = useState('');
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      api.get(`/public/products/${slug}`),
      api.get('/public/offers').catch(() => ({ data: [] })),
      api.get('/public/exchange-rates').catch(() => ({ data: [] })),
    ])
      .then(([res, offRes, exRes]) => {
        setProduct(res.data);
        setOffers(offRes.data || []);
        setExchangeRates(exRes.data || []);
        const primary = res.data.images?.find((i) => i.primary) || res.data.images?.[0];
        setSelectedImage(primary ? primary.imageUrl : '');
      })
      .catch(() => setError('Product not found'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) return <div className="container py-5 text-center text-muted">Loading product details...</div>;
  if (error || !product) {
    return (
      <div className="container py-5 text-center">
        <h4>Product Not Found</h4>
        <Link to="/shop" className="btn btn-bw-primary mt-3">Back to Shop</Link>
      </div>
    );
  }

  const stock = product.inventory?.availableQuantity ?? 0;
  const inStock = stock > 0;
  const matchingExchange = exchangeRates.find(
    (r) => r.categorySlug === product.category?.slug && Number(r.exchangeAmount) > 0
  );
  const exchangeAmount = matchingExchange ? Number(matchingExchange.exchangeAmount) : 0;
  const effectivePrice = Math.max(0, Number(product.sellingPrice) - (withExchange ? exchangeAmount : 0));

  let specs = {};
  if (product.specificationsJson) {
    try {
      specs = JSON.parse(product.specificationsJson);
    } catch {
      specs = {};
    }
  }

  const handleAddToCart = async () => {
    if (!inStock || adding) return;
    setAdding(true);
    try {
      await addToCart(product.id, qty, withExchange);
      navigate('/cart');
    } finally {
      setAdding(false);
    }
  };

  const whatsappNum = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');
  const whatsappUrl = whatsappNum
    ? `https://wa.me/${whatsappNum.length === 10 ? '91' + whatsappNum : whatsappNum}?text=${encodeURIComponent(
        `Hello, I am interested in ${product.name} (Model: ${product.modelNumber}, Price: ₹${product.sellingPrice}). Is it available for Pune delivery?`
      )}`
    : '/contact';

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    brand: { '@type': 'Brand', name: product.brand?.name },
    description: product.shortDescription || product.description,
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.sellingPrice,
      availability: inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <>
      <SeoHead
        title={`${product.name} (${product.modelNumber}) | Pune Price & Specs`}
        description={product.shortDescription || `Buy ${product.name} in Pune with genuine warranty and doorstep installation.`}
        canonicalPath={`/products/${product.slug}`}
        schema={productSchema}
      />

      <div className="container py-4">
        <nav aria-label="breadcrumb" className="mb-3">
          <ol className="breadcrumb small">
            <li className="breadcrumb-item"><Link to="/">Home</Link></li>
            <li className="breadcrumb-item"><Link to="/shop">Shop</Link></li>
            <li className="breadcrumb-item">
              <Link to={`/shop?category=${product.category?.slug}`}>{product.category?.name}</Link>
            </li>
            <li className="breadcrumb-item active">{product.modelNumber}</li>
          </ol>
        </nav>

        <div className="row g-4">
          {/* Gallery */}
          <div className="col-lg-5">
            <div className="bw-card p-4 text-center bg-bw-light mb-3" style={{ minHeight: '340px' }}>
              <img
                src={selectedImage ? resolveAssetUrl(selectedImage) : getProductImageUrl(product)}
                alt={product.name}
                className="img-fluid"
                style={{ maxHeight: '310px', objectFit: 'contain' }}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="d-flex gap-2 flex-wrap">
                {product.images.map((img) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setSelectedImage(img.imageUrl)}
                    className={`btn p-1 border rounded ${selectedImage === img.imageUrl ? 'border-primary border-2' : ''}`}
                    style={{ width: '72px', height: '72px' }}
                  >
                    <img
                      src={resolveAssetUrl(img.imageUrl)}
                      alt={img.altText || product.name}
                      className="img-fluid h-100 w-100 object-fit-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="col-lg-7">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="badge bg-bw-navy">{product.brand?.name}</span>
              <span className="badge bg-light text-dark border">{product.category?.name}</span>
              {inStock ? (
                <span className="badge bg-success-subtle text-success border border-success-subtle">
                  In Stock ({stock} available)
                </span>
              ) : (
                <span className="badge bg-danger-subtle text-danger border border-danger-subtle">Out of Stock</span>
              )}
            </div>

            <h1 className="h2 mb-2">{product.name}</h1>
            <p className="text-muted small mb-3">
              Model: <strong>{product.modelNumber}</strong> &bull; SKU: <strong>{product.sku}</strong>
            </p>

            <div className="bg-bw-light p-3 rounded-3 mb-3">
              <div className="d-flex align-items-baseline gap-3">
                <span className="display-6 fw-bold text-bw-navy">
                  ₹{Number(product.sellingPrice).toLocaleString('en-IN')}
                </span>
                {Number(product.mrp) > Number(product.sellingPrice) && (
                  <>
                    <span className="text-muted text-decoration-line-through fs-5">
                      MRP ₹{Number(product.mrp).toLocaleString('en-IN')}
                    </span>
                    <span className="badge bg-danger">
                      Save {Math.round(Number(product.discountPercentage))}%
                    </span>
                  </>
                )}
              </div>
              <div className="small text-muted mt-1">Inclusive of GST. Old battery exchange quotation available.</div>
            </div>

            {product.warrantyMonths > 0 && (
              <div className="d-flex align-items-center gap-2 mb-3 text-success fw-semibold small">
                <ShieldCheck size={18} />
                <span>
                  Warranty: {product.warrantyMonths} Months {product.warrantySummary ? `(${product.warrantySummary})` : ''}
                </span>
              </div>
            )}

            {offers
              .filter((o) => {
                if (!o.applicableProductIds) return true;
                const ids = o.applicableProductIds.split(',').map((s) => s.trim());
                return ids.includes(String(product.id));
              })
              .map((o) => (
                <div key={o.id} className="alert alert-warning py-2 px-3 small mb-3 d-flex justify-content-between align-items-center">
                  <span>
                    <strong>Offer: {o.title}</strong> ({o.discountType === 'PERCENTAGE' ? `${o.discountValue}% OFF` : `₹${o.discountValue} OFF`})
                  </span>
                  {o.couponCode && <span className="badge bg-bw-navy text-bw-yellow">Code: {o.couponCode}</span>}
                </div>
              ))}

            <p className="mb-3">{product.shortDescription || product.description}</p>

            {/* Old Battery Exchange Selector */}
            {exchangeAmount > 0 && (
              <div className="bw-card p-3 mb-4 bg-bw-light">
                <div className="fw-bold small text-bw-navy mb-2">Old Battery Exchange Option</div>
                <div className="row g-2">
                  <div className="col-sm-6">
                    <label className={`form-check border rounded p-2 mb-0 bg-white d-flex align-items-center gap-2 ${!withExchange ? 'border-primary border-2' : ''}`}>
                      <input
                        type="radio"
                        className="form-check-input m-0"
                        name="exchangeOpt"
                        checked={!withExchange}
                        onChange={() => setWithExchange(false)}
                      />
                      <span className="small">
                        <strong>Without Exchange</strong>
                        <span className="d-block text-muted">₹{Number(product.sellingPrice).toLocaleString('en-IN')}</span>
                      </span>
                    </label>
                  </div>
                  <div className="col-sm-6">
                    <label className={`form-check border rounded p-2 mb-0 bg-white d-flex align-items-center gap-2 ${withExchange ? 'border-success border-2' : ''}`}>
                      <input
                        type="radio"
                        className="form-check-input m-0"
                        name="exchangeOpt"
                        checked={withExchange}
                        onChange={() => setWithExchange(true)}
                      />
                      <span className="small">
                        <strong className="text-success">With Old Battery (-₹{exchangeAmount.toLocaleString('en-IN')})</strong>
                        <span className="d-block fw-bold text-bw-navy">₹{effectivePrice.toLocaleString('en-IN')}</span>
                      </span>
                    </label>
                  </div>
                </div>
                <div className="text-muted mt-1" style={{ fontSize: '11px' }}>
                  Technician collects your old battery at doorstep delivery/installation.
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="d-flex flex-wrap align-items-center gap-3 mb-4">
              <div className="input-group" style={{ width: '130px' }}>
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                >
                  -
                </button>
                <input type="text" className="form-control text-center" value={qty} readOnly />
                <button
                  className="btn btn-outline-secondary"
                  type="button"
                  onClick={() => setQty((q) => Math.min(Math.max(1, stock), q + 1))}
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock || adding}
                onClick={handleAddToCart}
                className="btn btn-bw-primary px-4 d-flex align-items-center gap-2"
              >
                <ShoppingCart size={18} /> Add to Cart
              </button>

              <button
                type="button"
                disabled={!inStock || adding}
                onClick={async () => {
                  await addToCart(product.id, qty, withExchange);
                  navigate('/checkout');
                }}
                className="btn btn-bw-accent px-4 d-flex align-items-center gap-2"
              >
                <Zap size={18} /> Buy Now
              </button>

              <a
                href={whatsappUrl}
                target={whatsappNum ? '_blank' : undefined}
                rel="noopener noreferrer"
                className="btn btn-success d-flex align-items-center gap-2"
              >
                <MessageCircle size={18} /> Enquire on WhatsApp
              </a>
            </div>

            <div className="border-top pt-3 small text-muted d-flex flex-column gap-2">
              <div className="d-flex align-items-center gap-2">
                <Truck size={16} className="text-bw-navy" />
                <span>Doorstep delivery &amp; installation available across Pune ({settings.delivery_areas})</span>
              </div>
              <div className="d-flex align-items-center gap-2">
                <CheckCircle2 size={16} className="text-success" />
                <span>100% genuine sealed unit with official warranty card</span>
              </div>
            </div>
          </div>
        </div>

        {/* Specifications & Description */}
        <div className="row g-4 mt-4">
          <div className="col-lg-6">
            <div className="bw-card p-4 h-100">
              <h5 className="mb-3">Technical Specifications</h5>
              <table className="table table-sm mb-0">
                <tbody>
                  <tr><th>Brand</th><td>{product.brand?.name}</td></tr>
                  <tr><th>Model Number</th><td>{product.modelNumber}</td></tr>
                  <tr><th>Capacity</th><td>{product.capacityAh || 'N/A'}</td></tr>
                  <tr><th>Voltage</th><td>{product.voltage || '12V'}</td></tr>
                  <tr><th>Dimensions</th><td>{product.dimensions || 'Standard'}</td></tr>
                  <tr><th>Warranty</th><td>{product.warrantyMonths} Months</td></tr>
                  {Object.entries(specs).map(([k, v]) => (
                    <tr key={k}><th>{k}</th><td>{String(v)}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="col-lg-6">
            <div className="bw-card p-4 h-100">
              <h5 className="mb-3">Product Description</h5>
              <p className="text-muted mb-0" style={{ whiteSpace: 'pre-line' }}>
                {product.description || product.shortDescription || 'Genuine high-performance battery.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
