import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Wrench, CheckCircle2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import SeoHead from '../components/SeoHead';

export default function BookServicePage() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { settings } = useSettings();

  const [services, setServices] = useState([]);
  const [brands, setBrands] = useState([]);
  const [confirmation, setConfirmation] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    customerName: user?.fullName || '',
    customerPhone: user?.phone || '',
    customerEmail: user?.email || '',
    vehicleCategory: 'Car',
    vehicleManufacturer: '',
    vehicleModel: '',
    registrationNumber: '',
    serviceTypeId: '',
    serviceName: 'Doorstep Battery Installation',
    preferredBrand: '',
    visitType: 'HOME_INSTALLATION',
    address: '',
    area: 'Kothrud',
    pincode: '',
    preferredDate: new Date().toISOString().split('T')[0],
    preferredTime: '10:00 AM - 12:00 PM',
    additionalInfo: '',
  });

  useEffect(() => {
    Promise.all([
      api.get('/public/services').catch(() => ({ data: [] })),
      api.get('/public/brands').catch(() => ({ data: [] })),
    ]).then(([sRes, bRes]) => {
      const list = sRes.data || [];
      setServices(list);
      setBrands(bRes.data || []);
      const slugParam = searchParams.get('service');
      const matched = slugParam ? list.find((s) => s.slug === slugParam) : list[0];
      if (matched) {
        setForm((prev) => ({ ...prev, serviceTypeId: matched.id, serviceName: matched.name }));
      }
    });
  }, [searchParams]);

  const puneAreas = (settings.delivery_areas || 'Kothrud, Wakad, Hinjewadi, Baner, Aundh, Viman Nagar, Hadapsar, Kharadi')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const handleServiceSelect = (id) => {
    const found = services.find((s) => String(s.id) === String(id));
    setForm({
      ...form,
      serviceTypeId: id,
      serviceName: found ? found.name : form.serviceName,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        serviceTypeId: form.serviceTypeId ? Number(form.serviceTypeId) : null,
      };
      const res = await api.post('/public/bookings', payload);
      setConfirmation(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to submit booking. Please check all fields.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title="Book Battery Replacement & Inverter Service in Pune"
        description="Schedule doorstep battery replacement, inverter installation, inverter repair, or emergency battery assistance in Pune."
        canonicalPath="/book-service"
      />

      <div className="bg-bw-navy text-white py-4">
        <div className="container">
          <div className="d-flex align-items-center gap-2 text-bw-yellow small fw-bold mb-1">
            <Wrench size={16} /> PUNE SERVICE &amp; INSTALLATION
          </div>
          <h1 className="h2 text-white mb-0">Book Battery &amp; Inverter Service</h1>
        </div>
      </div>

      <div className="container py-5">
        {confirmation ? (
          <div className="bw-card p-5 text-center mx-auto" style={{ maxWidth: '620px' }}>
            <CheckCircle2 size={56} className="text-success mb-3" />
            <h2 className="h4 mb-2">Service Booking Confirmed!</h2>
            <p className="text-muted mb-3">Your unique Booking ID is:</p>
            <div className="bg-bw-light border rounded-3 py-2 px-4 d-inline-block fw-bold fs-5 text-bw-navy mb-3">
              {confirmation.bookingNumber}
            </div>
            <p className="small text-muted mb-4">
              Service: <strong>{confirmation.serviceName}</strong> on <strong>{confirmation.preferredDate}</strong> ({confirmation.preferredTime}).
              Our technician team will confirm shortly.
            </p>
            <button type="button" className="btn btn-bw-primary" onClick={() => setConfirmation(null)}>
              Book Another Service
            </button>
          </div>
        ) : (
          <div className="bw-card p-4 p-lg-5 mx-auto" style={{ maxWidth: '900px' }}>
            {error && <div className="alert alert-danger">{error}</div>}
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Full Name *</label>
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

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Required Service *</label>
                <select className="form-select" required value={form.serviceTypeId} onChange={(e) => handleServiceSelect(e.target.value)}>
                  {services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Visit Type *</label>
                <select className="form-select" value={form.visitType} onChange={(e) => setForm({ ...form, visitType: e.target.value })}>
                  <option value="HOME_INSTALLATION">Home / Doorstep Visit</option>
                  <option value="SHOP_VISIT">Shop Visit</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Preferred Brand</label>
                <select className="form-select" value={form.preferredBrand} onChange={(e) => setForm({ ...form, preferredBrand: e.target.value })}>
                  <option value="">Any Brand</option>
                  {brands.map((b) => <option key={b.id} value={b.name}>{b.name}</option>)}
                </select>
              </div>

              <div className="col-md-3">
                <label className="form-label small fw-semibold">Vehicle Category</label>
                <select className="form-select" value={form.vehicleCategory} onChange={(e) => setForm({ ...form, vehicleCategory: e.target.value })}>
                  <option value="Two-Wheeler">Two-Wheeler</option>
                  <option value="Car">Car</option>
                  <option value="SUV & MUV">SUV &amp; MUV</option>
                  <option value="Commercial">Commercial / Truck</option>
                  <option value="Home Inverter / UPS">Home Inverter / UPS</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Manufacturer</label>
                <input type="text" className="form-control" placeholder="e.g. Maruti, Luminous" value={form.vehicleManufacturer} onChange={(e) => setForm({ ...form, vehicleManufacturer: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Model</label>
                <input type="text" className="form-control" placeholder="e.g. Swift, Eco Watt" value={form.vehicleModel} onChange={(e) => setForm({ ...form, vehicleModel: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Reg. Number (Optional)</label>
                <input type="text" className="form-control" placeholder="MH12AB1234" value={form.registrationNumber} onChange={(e) => setForm({ ...form, registrationNumber: e.target.value })} />
              </div>

              <div className="col-md-6">
                <label className="form-label small fw-semibold">Complete Address *</label>
                <input type="text" className="form-control" required value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Pune Area *</label>
                <select className="form-select" required value={form.area} onChange={(e) => setForm({ ...form, area: e.target.value })}>
                  {puneAreas.map((a) => <option key={a} value={a}>{a}</option>)}
                  <option value="Other">Other Pune Area</option>
                </select>
              </div>
              <div className="col-md-3">
                <label className="form-label small fw-semibold">Pincode *</label>
                <input type="text" className="form-control" required pattern="[0-9]{6}" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
              </div>

              <div className="col-md-4">
                <label className="form-label small fw-semibold">Preferred Date *</label>
                <input type="date" className="form-control" required value={form.preferredDate} onChange={(e) => setForm({ ...form, preferredDate: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Preferred Time Slot *</label>
                <select className="form-select" value={form.preferredTime} onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}>
                  <option value="9:00 AM - 11:00 AM">9:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 1:00 PM">11:00 AM - 1:00 PM</option>
                  <option value="2:00 PM - 5:00 PM">2:00 PM - 5:00 PM</option>
                  <option value="5:00 PM - 8:00 PM">5:00 PM - 8:00 PM</option>
                  <option value="Emergency Immediate">Emergency / Immediate</option>
                </select>
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-semibold">Additional Information</label>
                <input type="text" className="form-control" value={form.additionalInfo} onChange={(e) => setForm({ ...form, additionalInfo: e.target.value })} />
              </div>

              <div className="col-12 mt-3">
                <button type="submit" disabled={submitting} className="btn btn-bw-accent px-5 py-2">
                  {submitting ? 'Submitting...' : 'Confirm Service Booking'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </>
  );
}
