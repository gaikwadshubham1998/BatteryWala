import { useState } from 'react';
import { RefreshCw, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import SeoHead from '../components/SeoHead';

export default function ExchangePage() {
  const [form, setForm] = useState({
    customerName: '',
    customerPhone: '',
    existingBrand: '',
    batteryType: 'Car Battery',
    batteryCapacity: '',
    batteryAge: '',
    vehicleDetails: '',
    location: '',
    photoUrl: '',
  });
  const [uploading, setUploading] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'exchange');
      const res = await api.post('/public/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((prev) => ({ ...prev, photoUrl: res.data.url }));
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await api.post('/public/exchange', form);
    setSubmitted(res.data);
  };

  return (
    <>
      <SeoHead
        title="Old Battery Exchange Quotation | Pune"
        description="Submit your old automotive or inverter battery details to get an exchange quotation from our Pune team."
        canonicalPath="/exchange"
      />
      <div className="bg-bw-navy text-white py-4">
        <div className="container">
          <div className="d-flex align-items-center gap-2 text-bw-yellow small fw-bold mb-1">
            <RefreshCw size={16} /> OLD BATTERY EXCHANGE
          </div>
          <h1 className="h2 text-white mb-0">Request Old Battery Exchange Quotation</h1>
        </div>
      </div>

      <div className="container py-5">
        {submitted ? (
          <div className="bw-card p-5 text-center mx-auto" style={{ maxWidth: '580px' }}>
            <CheckCircle2 size={52} className="text-success mb-3" />
            <h4>Exchange Enquiry Submitted</h4>
            <p className="text-muted mb-3">Reference ID: <strong>{submitted.requestNumber}</strong></p>
            <p className="small text-muted mb-0">
              Our team will review your battery specifications and send you an official exchange quotation via WhatsApp/Phone.
            </p>
          </div>
        ) : (
          <div className="bw-card p-4 p-lg-5 mx-auto" style={{ maxWidth: '800px' }}>
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Full Name *</label>
                <input type="text" className="form-control" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
              </div>
              <div className="col-md-6">
                <label className="form-label small fw-semibold">Mobile Number *</label>
                <input type="tel" className="form-control" required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Existing Battery Brand *</label>
                <input type="text" className="form-control" required placeholder="e.g. Exide, Amaron" value={form.existingBrand} onChange={(e) => setForm({ ...form, existingBrand: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Battery Type *</label>
                <select className="form-select" value={form.batteryType} onChange={(e) => setForm({ ...form, batteryType: e.target.value })}>
                  <option value="Two-Wheeler Battery">Two-Wheeler Battery</option>
                  <option value="Car Battery">Car Battery</option>
                  <option value="SUV / Commercial Battery">SUV / Commercial Battery</option>
                  <option value="Inverter Tubular Battery">Inverter Tubular Battery</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Capacity (Ah)</label>
                <input type="text" className="form-control" placeholder="e.g. 35Ah, 150Ah" value={form.batteryCapacity} onChange={(e) => setForm({ ...form, batteryCapacity: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Battery Age</label>
                <input type="text" className="form-control" placeholder="e.g. 3.5 years" value={form.batteryAge} onChange={(e) => setForm({ ...form, batteryAge: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Vehicle / Inverter Details</label>
                <input type="text" className="form-control" value={form.vehicleDetails} onChange={(e) => setForm({ ...form, vehicleDetails: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Pune Location *</label>
                <input type="text" className="form-control" required placeholder="e.g. Baner, Pune" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label small fw-semibold">Upload Old Battery Photo (Optional)</label>
                <input type="file" accept="image/*" className="form-control" onChange={handlePhotoUpload} />
                {uploading && <div className="small text-muted mt-1">Uploading photo...</div>}
              </div>
              <div className="col-12 mt-3">
                <button type="submit" disabled={uploading} className="btn btn-bw-accent px-4">
                  Submit Exchange Enquiry
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
