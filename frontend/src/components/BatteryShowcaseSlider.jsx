import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight, Zap, ShieldCheck } from 'lucide-react';

const SHOWCASE_SLIDES = [
  {
    tag: 'CAR & SUV POWER',
    tagTone: 'red',
    title: 'High-Cranking Automotive Batteries',
    subtitle: 'Zero-maintenance silver alloy & AGM units built for Pune traffic & highway drives.',
    spec: '35Ah – 100Ah • Up to 72M Warranty',
    image: '/images/prod-car-battery.jpg',
    to: '/shop?category=car-batteries',
    cta: 'Shop Car Batteries',
  },
  {
    tag: 'TWO-WHEELER',
    tagTone: 'green',
    title: 'Instant-Start Bike & Scooter Batteries',
    subtitle: 'Factory-charged VRLA sealed batteries for motorcycles, scooters & sports bikes.',
    spec: '4Ah – 9Ah • Spill-Proof VRLA',
    image: '/images/prod-bike-battery.jpg',
    to: '/shop?category=bike-batteries',
    cta: 'Shop Bike Batteries',
  },
  {
    tag: 'HOME UPS & INVERTER',
    tagTone: 'red',
    title: 'Tall Tubular Inverter Batteries',
    subtitle: 'Deep-cycle tubular plates engineered for long power cuts & fast recharge.',
    spec: '150Ah – 220Ah • Pure Sine Wave Ready',
    image: '/images/prod-inverter-battery.jpg',
    to: '/shop?category=inverter-batteries',
    cta: 'Shop Inverter Batteries',
  },
  {
    tag: 'SOLAR & BACKUP',
    tagTone: 'green',
    title: 'Solar & Home Power Systems',
    subtitle: 'Complete inverter + solar tubular combos with neat doorstep installation.',
    spec: 'C10 Solar Grade • High Efficiency',
    image: '/images/banner-inverter-solar.jpg',
    to: '/shop?category=home-ups',
    cta: 'Explore Home & Solar',
  },
  {
    tag: 'DOORSTEP VAN',
    tagTone: 'red',
    title: '45-Min Express Replacement',
    subtitle: 'Mobile technician arrives with digital load tester & factory-sealed battery.',
    spec: 'Free Alternator Check • Old Exchange',
    image: '/images/hero-batteries.jpg',
    to: '/book-service',
    cta: 'Book Express Service',
  },
];

export default function BatteryShowcaseSlider() {
  const trackRef = useRef(null);

  const scrollByCard = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth * 0.75);
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <section className="py-5 bg-bw-light">
      <div className="container">
        <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
          <div>
            <span className="badge bg-bw-red px-3 py-2 rounded-pill mb-2 d-inline-flex align-items-center gap-1">
              <Zap size={13} /> POWER GALLERY SLIDER
            </span>
            <h2 className="mb-1">Explore Batteries &amp; Power Solutions</h2>
            <p className="text-muted mb-0">Swipe or use arrows to browse automotive, two-wheeler, inverter &amp; solar systems</p>
          </div>
          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              className="btn btn-sm btn-bw-outline rounded-circle p-2 d-inline-flex"
              aria-label="Previous battery slide"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              className="btn btn-sm btn-bw-primary rounded-circle p-2 d-inline-flex"
              aria-label="Next battery slide"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>

        <div ref={trackRef} className="bw-h-slider-track">
          {SHOWCASE_SLIDES.map((slide, idx) => (
            <div key={idx} className="bw-h-slider-item">
              <div className="bw-card bw-card-hover h-100 d-flex flex-column overflow-hidden">
                <div
                  className="position-relative d-flex align-items-center justify-content-center p-3"
                  style={{
                    height: '210px',
                    background: 'linear-gradient(145deg, #24040A 0%, #3E0813 60%, #0D2618 100%)',
                  }}
                >
                  <img
                    src={slide.image}
                    alt={slide.title}
                    className="img-fluid rounded bw-img-zoom"
                    style={{ maxHeight: '175px', objectFit: 'contain' }}
                  />
                  <span
                    className={`badge position-absolute top-0 start-0 m-3 px-2 py-1 fw-bold ${
                      slide.tagTone === 'red' ? 'bg-bw-red' : 'bg-bw-yellow'
                    }`}
                  >
                    {slide.tag}
                  </span>
                </div>

                <div className="p-4 d-flex flex-column flex-grow-1">
                  <div className="small fw-semibold text-bw-green d-flex align-items-center gap-1 mb-2">
                    <ShieldCheck size={14} /> {slide.spec}
                  </div>
                  <h5 className="fw-bold mb-2">{slide.title}</h5>
                  <p className="small text-muted mb-4 flex-grow-1">{slide.subtitle}</p>
                  <Link
                    to={slide.to}
                    className={`btn btn-sm w-100 d-inline-flex align-items-center justify-content-center gap-1 ${
                      slide.tagTone === 'red' ? 'btn-bw-primary' : 'btn-bw-accent'
                    }`}
                  >
                    {slide.cta} <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
