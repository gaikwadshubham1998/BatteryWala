import { Link } from 'react-router-dom';
import { ShoppingCart, ShieldCheck } from 'lucide-react';
import { getProductImageUrl } from '../services/api';
import { useCart } from '../context/CartContext';
import { useState } from 'react';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const imageSrc = getProductImageUrl(product);
  const stock = product.inventory?.availableQuantity ?? 0;
  const inStock = stock > 0;

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!inStock || adding) return;
    try {
      setAdding(true);
      await addToCart(product.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="bw-card bw-card-hover h-100 d-flex flex-column overflow-hidden">
      <Link to={`/products/${product.slug}`} className="text-decoration-none position-relative bg-bw-light d-flex align-items-center justify-content-center" style={{ height: '200px' }}>
        <img
          src={imageSrc}
          alt={product.name}
          className="img-fluid p-3 bw-img-zoom"
          style={{ maxHeight: '190px', objectFit: 'contain' }}
        />
        {Number(product.discountPercentage) > 0 && (
          <span className="badge bg-danger position-absolute top-0 start-0 m-2 px-2 py-1">
            {Math.round(Number(product.discountPercentage))}% OFF
          </span>
        )}
        {product.warrantyMonths > 0 && (
          <span className="badge bg-bw-navy text-white position-absolute top-0 end-0 m-2 px-2 py-1 d-flex align-items-center gap-1">
            <ShieldCheck size={12} /> {product.warrantyMonths}M
          </span>
        )}
      </Link>

      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-1">
          <span className="text-uppercase fw-semibold text-muted" style={{ fontSize: '11px', letterSpacing: '0.04em' }}>
            {product.brand?.name}
          </span>
          <span className="badge bg-light text-dark border" style={{ fontSize: '11px' }}>
            {product.capacityAh || product.modelNumber}
          </span>
        </div>

        <Link to={`/products/${product.slug}`} className="text-decoration-none">
          <h6 className="mb-1 text-bw-navy fw-bold" style={{ lineHeight: '1.35' }}>
            {product.name}
          </h6>
        </Link>
        <div className="text-muted small mb-3">Model: {product.modelNumber}</div>

        <div className="mt-auto">
          <div className="d-flex align-items-baseline gap-2 mb-2">
            <span className="fs-5 fw-bold text-bw-navy">
              ₹{Number(product.sellingPrice).toLocaleString('en-IN')}
            </span>
            {Number(product.mrp) > Number(product.sellingPrice) && (
              <span className="text-muted text-decoration-line-through small">
                ₹{Number(product.mrp).toLocaleString('en-IN')}
              </span>
            )}
          </div>

          <div className="d-flex gap-2">
            <button
              type="button"
              onClick={handleAdd}
              disabled={!inStock || adding}
              className={`btn btn-sm flex-grow-1 d-flex align-items-center justify-content-center gap-1 ${
                inStock ? (added ? 'btn-success' : 'btn-bw-accent') : 'btn-secondary'
              }`}
            >
              <ShoppingCart size={15} />
              {!inStock ? 'Out of Stock' : added ? 'Added!' : adding ? 'Adding...' : 'Add to Cart'}
            </button>
            <Link to={`/products/${product.slug}`} className="btn btn-sm btn-bw-outline">
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
