import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight, RefreshCw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { resolveAssetUrl } from '../services/api';
import SeoHead from '../components/SeoHead';

export default function CartPage() {
  const { cart, updateQuantity, toggleExchange, removeItem } = useCart();
  const navigate = useNavigate();

  const payable = cart.payableSubtotal ?? cart.subtotal ?? 0;

  return (
    <>
      <SeoHead title="Shopping Cart" canonicalPath="/cart" />
      <div className="container py-5">
        <h1 className="h3 mb-4">Your Shopping Cart</h1>

        {cart.items?.length === 0 ? (
          <div className="bw-card p-5 text-center">
            <ShoppingBag size={48} className="text-muted mb-3" />
            <h5>Your cart is empty</h5>
            <p className="text-muted small mb-4">Explore our genuine automotive, inverter, and solar batteries.</p>
            <Link to="/shop" className="btn btn-bw-primary">Browse Batteries</Link>
          </div>
        ) : (
          <div className="row g-4">
            <div className="col-lg-8">
              <div className="bw-card p-3">
                {cart.items.map((item) => (
                  <div key={item.id} className="py-3 border-bottom">
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                      <div className="d-flex align-items-center gap-3">
                        <img
                          src={item.imageUrl ? resolveAssetUrl(item.imageUrl) : '/images/prod-car-battery.jpg'}
                          alt={item.name}
                          className="rounded border p-1 bg-bw-light"
                          style={{ width: '72px', height: '72px', objectFit: 'contain' }}
                        />
                        <div>
                          <Link to={`/products/${item.slug}`} className="fw-bold text-bw-navy text-decoration-none">
                            {item.name}
                          </Link>
                          <div className="small text-muted">Model: {item.modelNumber}</div>
                          <div className="small fw-semibold">₹{Number(item.unitPrice).toLocaleString('en-IN')}</div>
                        </div>
                      </div>

                      <div className="d-flex align-items-center gap-3">
                        <div className="input-group input-group-sm" style={{ width: '110px' }}>
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            -
                          </button>
                          <input type="text" className="form-control text-center" value={item.quantity} readOnly />
                          <button
                            className="btn btn-outline-secondary"
                            type="button"
                            disabled={item.quantity >= item.availableStock}
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                        <div className="fw-bold text-bw-navy" style={{ minWidth: '85px', textAlign: 'right' }}>
                          ₹{Number(item.lineTotal).toLocaleString('en-IN')}
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => removeItem(item.id)}
                          aria-label="Remove item"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    {Number(item.exchangeRatePerUnit) > 0 && (
                      <div className="mt-2 ms-md-5 ps-md-4">
                        <label className="form-check small d-inline-flex align-items-center gap-2 bg-bw-light px-3 py-1 rounded border mb-0">
                          <input
                            type="checkbox"
                            className="form-check-input m-0"
                            checked={Boolean(item.withExchange)}
                            onChange={(e) => toggleExchange(item.id, e.target.checked)}
                          />
                          <RefreshCw size={13} className="text-success" />
                          <span>
                            Exchange Old Battery (Save <strong>₹{Number(item.exchangeRatePerUnit).toLocaleString('en-IN')}</strong>/unit)
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="col-lg-4">
              <div className="bw-card p-4">
                <h5 className="mb-3">Order Summary</h5>
                <div className="d-flex justify-content-between mb-2">
                  <span className="text-muted">Items ({cart.itemCount})</span>
                  <span>₹{Number(cart.subtotal).toLocaleString('en-IN')}</span>
                </div>
                {Number(cart.exchangeSavings) > 0 && (
                  <div className="d-flex justify-content-between mb-2 text-success fw-semibold small">
                    <span>Old Battery Exchange Savings</span>
                    <span>-₹{Number(cart.exchangeSavings).toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="d-flex justify-content-between mb-3 small text-muted">
                  <span>Delivery &amp; Installation</span>
                  <span>Calculated at checkout</span>
                </div>
                <hr />
                <div className="d-flex justify-content-between fw-bold fs-5 mb-4">
                  <span>Payable Total</span>
                  <span>₹{Number(payable).toLocaleString('en-IN')}</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/checkout')}
                  className="btn btn-bw-accent w-100 py-2"
                >
                  Proceed to Checkout <ArrowRight size={16} className="ms-1" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
