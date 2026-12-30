import { ShieldCheck, Wrench, Truck } from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import SeoHead from '../components/SeoHead';

export default function AboutPage() {
  const { settings } = useSettings();

  return (
    <>
      <SeoHead
        title={`About Us | ${settings.business_name}`}
        description="Learn about our Pune-based automotive battery sales, inverter power solutions, and doorstep installation services."
        canonicalPath="/about"
      />
      <div className="bg-bw-navy text-white py-5">
        <div className="container">
          <h1 className="h2 text-white mb-2">About {settings.business_name}</h1>
          <p className="opacity-75 mb-0">{settings.business_tagline}</p>
        </div>
      </div>

      <div className="container py-5">
        <div className="row g-4 align-items-center mb-5">
          <div className="col-lg-7">
            <h2 className="h3 mb-3">Established Automotive &amp; Power Backup Specialists in Pune</h2>
            <p className="text-muted">
              We provide genuine automotive, two-wheeler, SUV, commercial, tractor, solar, and inverter batteries across Pune, Maharashtra.
              From doorstep battery replacement to complete Home UPS installation and servicing, our technical team ensures reliable performance and transparent warranty support.
            </p>
          </div>
          <div className="col-lg-5">
            <div className="bw-card p-4 bg-bw-light">
              <div className="d-flex gap-3 mb-3">
                <ShieldCheck size={24} className="text-bw-navy flex-shrink-0" />
                <div><strong>100% Genuine Products</strong><div className="small text-muted">Authorized dealer for leading brands.</div></div>
              </div>
              <div className="d-flex gap-3 mb-3">
                <Wrench size={24} className="text-bw-navy flex-shrink-0" />
                <div><strong>Certified Installation</strong><div className="small text-muted">Alternator &amp; load testing included.</div></div>
              </div>
              <div className="d-flex gap-3">
                <Truck size={24} className="text-bw-navy flex-shrink-0" />
                <div><strong>Pune-Wide Coverage</strong><div className="small text-muted">{settings.delivery_areas}</div></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
