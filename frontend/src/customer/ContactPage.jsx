import { useState } from 'react';
import { Phone, Mail, MapPin, Clock, CheckCircle2, MessageCircle } from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';
import SeoHead from '../components/SeoHead';

export default function ContactPage() {
  const { settings } = useSettings();
  const [form, setForm] = useState({ customerName: '', customerPhone: '', customerEmail: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await api.post('/public/enquiries', { ...form, enquiryType: 'CONTACT', source: 'CONTACT_PAGE' });
    setSent(true);
  };

  const whatsappNum = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');
  const whatsappLink = whatsappNum
    ? `https://wa.me/${whatsappNum.length === 10 ? '91' + whatsappNum : whatsappNum}?text=${encodeURIComponent('Hello, I have an enquiry.')}`
    : '#';

  return (
    <>
      <SeoHead
        title={`Contact Us | ${settings.business_name}`}
        description="Contact our Pune battery & inverter specialists for pricing, doorstep installation, or technical support."
        canonicalPath="/contact"
      />
      <div className="bg-bw-navy text-white py-4">
        <div className="container">
          <h1 className="h2 text-white mb-0">Contact Us</h1>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="bw-card p-4 h-100">
              <h5 className="mb-3">Store &amp; Service Information</h5>
              <div className="d-flex flex-column gap-3 small">
                <div className="d-flex gap-2">
                  <MapPin size={18} className="text-bw-navy flex-shrink-0" />
                  <span>{settings.business_address || 'Pune, Maharashtra, India'}</span>
                </div>
                <div className="d-flex gap-2">
                  <Clock size={18} className="text-bw-navy flex-shrink-0" />
                  <span>{settings.working_hours}</span>
                </div>
                {settings.contact_phone && (
                  <div className="d-flex gap-2">
                    <Phone size={18} className="text-bw-navy flex-shrink-0" />
                    <a href={`tel:${settings.contact_phone}`} className="text-decoration-none">{settings.contact_phone}</a>
                  </div>
                )}
                {settings.contact_email && (
                  <div className="d-flex gap-2">
                    <Mail size={18} className="text-bw-navy flex-shrink-0" />
                    <a href={`mailto:${settings.contact_email}`} className="text-decoration-none">{settings.contact_email}</a>
                  </div>
                )}
              </div>
              {whatsappNum && (
                <a href={whatsappLink} target="_blank" rel="noreferrer" className="btn btn-success btn-sm mt-4 d-inline-flex align-items-center gap-1">
                  <MessageCircle size={15} /> Chat on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="col-lg-7">
            <div className="bw-card p-4">
              <h5 className="mb-3">Send Us a Message</h5>
              {sent ? (
                <div className="alert alert-success d-flex align-items-center gap-2 mb-0">
                  <CheckCircle2 size={20} />
                  <span>Thank you! Your enquiry has been received. We will contact you shortly.</span>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="row g-3">
                  <div className="col-md-6">
                    <input type="text" className="form-control" placeholder="Full Name *" required value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <input type="tel" className="form-control" placeholder="Mobile Number *" required value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <input type="email" className="form-control" placeholder="Email" value={form.customerEmail} onChange={(e) => setForm({ ...form, customerEmail: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <input type="text" className="form-control" placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <textarea rows="4" className="form-control" placeholder="How can we help you? *" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <button type="submit" className="btn btn-bw-primary px-4">Submit Enquiry</button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
