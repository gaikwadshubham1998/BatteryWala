import { Link, useParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import SeoHead from '../components/SeoHead';

export default function OrderConfirmationPage() {
  const { orderNumber } = useParams();

  return (
    <>
      <SeoHead title="Order Confirmed" canonicalPath={`/order-confirmation/${orderNumber}`} />
      <div className="container py-5">
        <div className="bw-card p-5 text-center mx-auto" style={{ maxWidth: '600px' }}>
          <CheckCircle2 size={56} className="text-success mb-3" />
          <h1 className="h3 mb-2">Thank You! Your Order is Placed</h1>
          <p className="text-muted mb-3">
            Your unique order reference number is:
          </p>
          <div className="bg-bw-light border rounded-3 py-2 px-4 d-inline-block fw-bold fs-5 text-bw-navy mb-4">
            {orderNumber}
          </div>
          <p className="small text-muted mb-4">
            You can track your order status anytime using your order number and registered mobile number.
          </p>
          <div className="d-flex justify-content-center gap-3">
            <Link to="/track-order" className="btn btn-bw-primary">Track Order</Link>
            <Link to="/shop" className="btn btn-bw-outline">Continue Shopping</Link>
          </div>
        </div>
      </div>
    </>
  );
}
