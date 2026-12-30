import { useState } from 'react';
import { ShieldCheck, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SeoHead from '../components/SeoHead';

export default function WarrantyPage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    customerName: user?.fullName || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    productBrand: '',
    batteryModel: '',
    purchaseDate: '',
    invoiceNumber: '',
    serialNumber: '',
    issueDescription: '',
    invoiceUrl: '',
    photoUrl: '',
  });
  const [submitted, setSubmitted] = useState(null);
  const [uploading, setUploading] = useState(false);

  const uploadFile = async (file, field) => {
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'warranty');
      const res = await api.post('/public/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((prev) => ({ ...prev, [field]: res.data.url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await api.post('/public/warranty', form);
    setSubmitted(res.data);
  };

  return (
    <>
      <SeoHead
        title="Battery Warranty Assistance & Claim Support | Pune"
        description="Submit a battery warranty claim with invoice and serial number for quick manufacturer assistance."
        canonicalPath="/warranty"
      />
      <div className="bg-bw-navy text-white py-4">
        <div className="container">
          <div className="d-flex align-items-center gap-2 text-bw-yellow small fw-bold mb-1">
            <ShieldCheck size={16} /> WARRANTY ASSISTANCE
          </div>
          <h1 className="h2 text-white mb-0">Submit Warranty Support Request</h1>
        </div>
      </div>

      <div className="container py-5">
        {submitted ? (
          <div className="bw-card p-5 text-center mx-auto" style={{ maxWidth: '580px' }}>
            <CheckCircle2 size={52} className="text-success mb-3" />
            <h4>Warranty Claim Logged</h4>
            <p className="text-muted mb-3">Claim Reference: <strong>{submitted.claimNumber}</strong></p>
            <p className="small text-muted mb-0">Status: <span className="badge bg-bw-navy">{submitted.status}</span></p>
          </div>
        ) : (
          <div className="bw-card p-4 p-lg-5 mx-auto" style={{ maxWidth: '850px' }}>
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Customer Name *</label>
                <input type="text" className="form-control" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Mobile Number *</label>
                <input type="tel" className="form-control" required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Email</label>
                <input type="email" className="form-control" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Product Brand *</label>
                <input type="text" className="form-control" required placeholder="e.g. Exide, Amaron" value={form.productBrand} onChange={(e) => setForm({ ...form, productBrand: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Battery Model *</label>
                <input type="text" className="form-control" required value={form.batteryModel} onChange={(e) => setForm({ ...form, batteryModel: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Purchase Date *</label>
                <input type="date" className="form-control" required value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Invoice Number *</label>
                <input type="text" className="form-control" required value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Battery Serial Number *</label>
                <input type="text" className="form-control" required value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} />
              </div>

              <div className="col-12">
                <label className="form-label small fw-semibold">Issue Description *</label>
                <textarea rows="3" className="form-control" required value={form.issueDescription} onChange={(e) => setForm({ ...form, issueDescription: e.target.value })} />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Upload Invoice (JPG/PNG/PDF)</label>
                <input type="file" accept="image/*,.pdf" className="form-control" onChange={(e) => uploadFile(e.target.files?.[0], 'invoiceUrl')} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Upload Battery Photo</label>
                <input type="file" accept="image/*" className="form-control" onChange={(e) => uploadFile(e.target.files?.[0], 'photoUrl')} />
              </div>

              <div className="col-12 mt-3">
                <button type="submit" disabled={uploading} className="btn btn-bw-primary px-4">
                  {uploading ? 'Uploading...' : 'Submit Warranty Claim'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
