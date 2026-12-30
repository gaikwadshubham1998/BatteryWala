import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Zap, Fan, Lightbulb, Tv, Wifi, Laptop, ArrowRight } from 'lucide-react';

const APPLIANCES = [
  { id: 'fans', label: 'Ceiling Fans', watts: 75, icon: Fan, defaultQty: 2 },
  { id: 'lights', label: 'LED Lights', watts: 15, icon: Lightbulb, defaultQty: 4 },
  { id: 'tv', label: 'LED TV', watts: 100, icon: Tv, defaultQty: 1 },
  { id: 'wifi', label: 'Wi-Fi Router', watts: 15, icon: Wifi, defaultQty: 1 },
  { id: 'laptop', label: 'Laptop / PC', watts: 65, icon: Laptop, defaultQty: 1 },
];

export default function InverterBackupCalculator() {
  const [counts, setCounts] = useState({ fans: 2, lights: 4, tv: 1, wifi: 1, laptop: 1 });
  const [hours, setHours] = useState(4);

  const totalWatts = APPLIANCES.reduce((sum, a) => sum + (counts[a.id] || 0) * a.watts, 0);
  const recommendedVa = totalWatts <= 500 ? '700VA - 900VA' : totalWatts <= 900 ? '1050VA - 1100VA' : '1500VA - 2000VA (Double Battery)';
  const neededWh = totalWatts * hours;
  const recommendedAh = neededWh <= 1200 ? '120Ah - 150Ah Tubular' : neededWh <= 2000 ? '150Ah - 180Ah Tall Tubular' : '2 x 150Ah Tall Tubular';

  const adjust = (id, delta) => {
    setCounts((prev) => ({ ...prev, [id]: Math.max(0, Math.min(10, (prev[id] || 0) + delta)) }));
  };

  return (
    <section className="py-5 bg-white">
      <div className="container">
        <div className="bw-card p-4 p-lg-5 border-0 shadow-sm bg-bw-light">
          <div className="row g-4 align-items-center">
            <div className="col-lg-7">
              <span className="badge bg-bw-navy text-bw-yellow fw-bold mb-2">SMART POWER ADVISOR</span>
              <h2 className="mb-2">Home Inverter &amp; Battery Backup Calculator</h2>
              <p className="text-muted small mb-4">
                Select your home appliances and desired backup hours to get an instant Home UPS &amp; tubular battery recommendation.
              </p>

              <div className="row g-2 mb-3">
                {APPLIANCES.map((app) => {
                  const Icon = app.icon;
                  return (
                    <div key={app.id} className="col-sm-6">
                      <div className="bg-white border rounded-3 px-3 py-2 d-flex justify-content-between align-items-center">
                        <div className="d-flex align-items-center gap-2 small">
                          <Icon size={16} className="text-bw-navy" />
                          <span>
                            <strong>{app.label}</strong>
                            <span className="text-muted ms-1">({app.watts}W)</span>
                          </span>
                        </div>
                        <div className="btn-group btn-group-sm">
                          <button type="button" className="btn btn-outline-secondary" onClick={() => adjust(app.id, -1)}>-</button>
                          <span className="btn btn-light disabled fw-bold text-dark" style={{ minWidth: '30px' }}>{counts[app.id] || 0}</span>
                          <button type="button" className="btn btn-outline-secondary" onClick={() => adjust(app.id, 1)}>+</button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="d-flex flex-wrap align-items-center gap-2">
                <span className="small fw-semibold text-bw-navy me-1">Backup Duration:</span>
                {[2, 4, 6, 8].map((h) => (
                  <button
                    key={h}
                    type="button"
                    onClick={() => setHours(h)}
                    className={`btn btn-sm rounded-pill px-3 ${hours === h ? 'btn-bw-primary' : 'btn-outline-secondary bg-white'}`}
                  >
                    {h} Hours
                  </button>
                ))}
              </div>
            </div>

            <div className="col-lg-5">
              <div className="bg-bw-navy text-white rounded-4 p-4 shadow">
                <div className="d-flex align-items-center gap-2 text-bw-yellow small fw-bold mb-3">
                  <Zap size={18} /> YOUR RECOMMENDED SETUP
                </div>
                <div className="mb-3">
                  <div className="small opacity-75">Total Appliance Load</div>
                  <div className="fs-4 fw-bold">{totalWatts} Watts</div>
                </div>
                <div className="mb-3">
                  <div className="small opacity-75">Recommended Home UPS / Inverter</div>
                  <div className="fs-5 fw-bold text-bw-yellow">{recommendedVa}</div>
                </div>
                <div className="mb-4">
                  <div className="small opacity-75">Recommended Battery ({hours}h backup)</div>
                  <div className="fs-5 fw-bold text-white">{recommendedAh}</div>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/shop?category=home-ups" className="btn btn-bw-accent btn-sm flex-grow-1">
                    Shop Inverters <ArrowRight size={14} className="ms-1" />
                  </Link>
                  <Link to="/shop?category=inverter-batteries" className="btn btn-outline-light btn-sm flex-grow-1">
                    Shop Batteries
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
