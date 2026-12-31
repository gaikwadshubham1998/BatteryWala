import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Wrench,
  BadgeIndianRupee,
  Truck,
  Award,
  Headphones,
  ArrowRight,
  Star,
  BatteryCharging,
  Zap,
  Phone,
  MessageCircle,
  Clock,
  MapPin,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api, { fetchPublicWithCache, resolveAssetUrl } from '../services/api';
import { useSettings } from '../context/SettingsContext';
import ProductCard from '../components/ProductCard';
import QuickBatteryFinder from '../components/QuickBatteryFinder';
import AnimatedBatteryGraphic from '../components/AnimatedBatteryGraphic';
import BatteryShowcaseSlider from '../components/BatteryShowcaseSlider';
import InverterBackupCalculator from '../components/InverterBackupCalculator';
import SeoHead from '../components/SeoHead';

const HERO_SLIDES = [
  {
    badge: "Pune's Trusted Battery & Power Solutions Partner",
    title: 'Powering Every Journey. Energising Every Home.',
    subtitle: 'Your trusted destination for genuine automotive batteries, inverter solutions and 45-minute doorstep service in Pune.',
    image: '/images/hero-batteries.jpg',
    primaryCta: { label: 'Shop Batteries', to: '/shop' },
    secondaryCta: { label: 'Book Installation', to: '/book-service' },
  },
  {
    badge: '45-Min Express Car & Bike Fitment',
    title: 'High-Cranking Automotive Power On Demand.',
    subtitle: 'Factory-sealed Exide, Amaron & SF Sonic batteries delivered and installed with a free alternator health check.',
    image: '/images/prod-car-battery.jpg',
    primaryCta: { label: 'Find Your Battery', to: '/find-battery' },
    secondaryCta: { label: 'Car & SUV Range', to: '/shop?category=car-batteries' },
  },
  {
    badge: 'Uninterrupted Home & Solar Backup',
    title: 'Pure Sine Wave Inverters & Tall Tubular Batteries.',
    subtitle: 'Silent, appliance-safe home UPS & solar tubular systems engineered for long backup and fast recharge.',
    image: '/images/banner-inverter-solar.jpg',
    primaryCta: { label: 'Explore Inverters', to: '/shop?category=inverter-batteries' },
    secondaryCta: { label: 'Calculate Backup', to: '/shop?category=home-ups' },
  },
  {
    badge: 'Instant Old Battery Exchange Value',
    title: 'Upgrade Your Battery & Save Instantly.',
    subtitle: 'Get transparent old battery buyback deductions right at checkout with official manufacturer warranty.',
    image: '/images/prod-inverter-battery.jpg',
    primaryCta: { label: 'Check Exchange Value', to: '/exchange' },
    secondaryCta: { label: 'View Active Offers', to: '/offers' },
  },
];

export default function HomePage() {
  const { settings } = useSettings();
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [services, setServices] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState('');
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  useEffect(() => {
    if (heroPaused) return undefined;
    const id = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(id);
  }, [heroPaused]);

  useEffect(() => {
    Promise.allSettled([
      fetchPublicWithCache('brands', '/public/brands', (data) => setBrands(data || [])),
      fetchPublicWithCache('categories', '/public/categories', (data) => setCategories(data || [])),
      fetchPublicWithCache('featured_products', '/public/products?featured=true&size=8', (data) => {
        setFeaturedProducts(data?.content || []);
        setLoading(false);
      }),
      fetchPublicWithCache('services', '/public/services', (data) => setServices(data || [])),
      fetchPublicWithCache('offers', '/public/offers', (data) => setOffers(data || [])),
      fetchPublicWithCache('reviews', '/public/reviews', (data) => setReviews(data || [])),
    ]).finally(() => setLoading(false));
  }, []);

  const handleCopyCoupon = (code) => {
    if (!code) return;
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(''), 2000);
  };

  const whyChooseUs = [
    { icon: ShieldCheck, title: 'Genuine Branded Products', desc: '100% authentic factory-sealed batteries with manufacturer warranty.' },
    { icon: Wrench, title: 'Professional Installation', desc: 'Trained technicians for safe automotive & inverter setup.' },
    { icon: BadgeIndianRupee, title: 'Competitive Pricing', desc: 'Transparent pricing with old battery exchange support.' },
    { icon: Truck, title: 'Doorstep Delivery', desc: 'Fast delivery and on-site installation across Pune.' },
    { icon: Award, title: 'Warranty Assistance', desc: 'End-to-end warranty claim support and quick resolution.' },
    { icon: Headphones, title: 'Expert Technical Support', desc: 'Guidance on the exact Ah capacity and inverter load matching.' },
  ];

  const localBusinessSchema = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: settings.business_name,
    address: {
      '@type': 'PostalAddress',
      streetAddress: settings.business_address,
      addressLocality: 'Pune',
      addressRegion: 'Maharashtra',
      addressCountry: 'IN',
    },
    telephone: settings.contact_phone || undefined,
  };

  const whatsappNum = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');
  const whatsappLink = whatsappNum
    ? `https://wa.me/${whatsappNum.length === 10 ? '91' + whatsappNum : whatsappNum}?text=${encodeURIComponent('Hello, I need help choosing a battery in Pune.')}`
    : '/contact';

  const activeSlide = HERO_SLIDES[heroIndex];

  return (
    <>
      <SeoHead
        title={settings.seo_title || 'Car, Bike & Inverter Battery Shop in Pune | Doorstep Installation'}
        description={settings.seo_description}
        canonicalPath="/"
        schema={localBusinessSchema}
      />

      {/* Full-Width Fancy Hero Image Slider */}
      <section
        className="bw-hero bw-hero-slider"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
      >
        <div
          key={heroIndex}
          className="bw-hero-slide w-100 py-5"
          style={{
            backgroundImage: `linear-gradient(105deg, rgba(24, 3, 8, 0.96) 0%, rgba(56, 7, 17, 0.88) 48%, rgba(12, 36, 22, 0.72) 100%), url('${activeSlide.image}')`,
          }}
        >
          <div className="container py-lg-4">
            <div className="row align-items-center g-4">
              <div className="col-lg-7 bw-animate-in">
                <div className="d-inline-flex align-items-center gap-2 bg-white bg-opacity-10 border border-white border-opacity-25 text-white px-3 py-1 rounded-pill small mb-3">
                  <span className="bw-live-dot" />
                  <span>Express Doorstep Delivery Active in Pune</span>
                </div>
                <div className="mb-2">
                  <span className="badge bg-bw-red fw-bold px-3 py-2 rounded-pill shadow-sm">
                    {activeSlide.badge}
                  </span>
                </div>
                <h1 className="display-4 mb-3">
                  {activeSlide.title}
                </h1>
                <p className="lead opacity-90 mb-4" style={{ maxWidth: '580px' }}>
                  {activeSlide.subtitle}
                </p>
                <div className="d-flex flex-wrap gap-3">
                  <Link to={activeSlide.primaryCta.to} className="btn btn-bw-accent btn-lg px-4 shadow">
                    {activeSlide.primaryCta.label} <ArrowRight size={18} className="ms-1" />
                  </Link>
                  <Link to={activeSlide.secondaryCta.to} className="btn btn-bw-primary btn-lg px-4 shadow">
                    {activeSlide.secondaryCta.label}
                  </Link>
                  <Link to="/find-battery" className="btn btn-link text-bw-yellow text-decoration-none fw-semibold px-2 align-self-center">
                    Find Compatible Battery &rarr;
                  </Link>
                </div>
              </div>

              <div className="col-lg-5 d-none d-lg-flex justify-content-center">
                <div className="bw-glass-card p-4 text-center" style={{ maxWidth: '320px' }}>
                  <AnimatedBatteryGraphic size={132} />
                  <div className="mt-3 fw-bold fs-5 text-white">100% Charged &amp; Ready</div>
                  <div className="small opacity-75 mb-3">Red-Core High-Cranking Power + Green Eco Longevity</div>
                  <div className="d-flex justify-content-center gap-2">
                    <span className="badge bg-bw-red px-2 py-1">45-Min Van</span>
                    <span className="badge bg-bw-yellow px-2 py-1">Free Check</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hero Slider Controls */}
        <div className="container position-relative">
          <div className="d-flex justify-content-between align-items-center pb-3 pt-1" style={{ marginTop: '-56px', position: 'relative', zIndex: 6 }}>
            <div className="d-flex align-items-center gap-2">
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  className={`bw-slider-dot ${idx === heroIndex ? 'active' : ''}`}
                  aria-label={`Go to slide ${idx + 1}`}
                />
              ))}
            </div>
            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                onClick={() => setHeroIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                className="bw-slider-arrow"
                aria-label="Previous hero slide"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={() => setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
                className="bw-slider-arrow"
                aria-label="Next hero slide"
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Pune Locality Ticker */}
      <div className="bw-ticker-red-green py-2 fw-semibold small bw-marquee-wrap">
        <div className="bw-marquee-track">
          <span>&#9889; Same-Day Doorstep Installation in Kothrud, Baner &amp; Wakad</span>
          <span>&#128663; Free Alternator &amp; Battery Health Check on Replacement</span>
          <span>&#128267; 100% Genuine Exide, Amaron, Luminous &amp; Microtek Batteries</span>
          <span>&#128205; Serving Hinjewadi, Aundh, Viman Nagar, Hadapsar, Kharadi &amp; PCMC</span>
          <span>&#9889; Same-Day Doorstep Installation in Kothrud, Baner &amp; Wakad</span>
          <span>&#128663; Free Alternator &amp; Battery Health Check on Replacement</span>
          <span>&#128267; 100% Genuine Exide, Amaron, Luminous &amp; Microtek Batteries</span>
          <span>&#128205; Serving Hinjewadi, Aundh, Viman Nagar, Hadapsar, Kharadi &amp; PCMC</span>
        </div>
      </div>

      {/* Trust Metrics Strip */}
      <section className="py-3 bg-bw-light border-bottom">
        <div className="container">
          <div className="row g-3 text-center">
            <div className="col-6 col-md-3 bw-animate-in">
              <div className="fw-bold fs-4 text-bw-navy">45 Min</div>
              <div className="small text-muted">Express Pune Dispatch</div>
            </div>
            <div className="col-6 col-md-3 bw-animate-in bw-delay-1">
              <div className="fw-bold fs-4 text-bw-navy">100%</div>
              <div className="small text-muted">Genuine Sealed Units</div>
            </div>
            <div className="col-6 col-md-3 bw-animate-in bw-delay-2">
              <div className="fw-bold fs-4 text-bw-navy">Up to 72M</div>
              <div className="small text-muted">Manufacturer Warranty</div>
            </div>
            <div className="col-6 col-md-3 bw-animate-in bw-delay-3">
              <div className="fw-bold fs-4 text-bw-navy">Old Exchange</div>
              <div className="small text-muted">Instant Quotation Support</div>
            </div>
          </div>
        </div>
      </section>

      {/* Instant Vehicle Battery Finder */}
      <QuickBatteryFinder />

      {/* Brands Section */}
      <section className="py-4 bg-bw-light border-bottom">
        <div className="container">
          <div className="d-flex flex-wrap align-items-center justify-content-center gap-4">
            <span className="text-uppercase small fw-bold text-muted">Authorized Brands:</span>
            {brands.map((brand) => (
              <Link
                key={brand.id}
                to={`/shop?brand=${brand.slug}`}
                className="text-decoration-none bg-white border rounded-3 px-4 py-2 d-flex align-items-center gap-2 shadow-sm bw-brand-pill"
              >
                {brand.logoUrl ? (
                  <img src={resolveAssetUrl(brand.logoUrl)} alt={brand.name} height="28" />
                ) : null}
                <span className="fw-bold text-bw-navy">{brand.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Promotional Product Banners */}
      <BatteryShowcaseSlider />

      <section className="py-4">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-6">
              <div className="bw-card overflow-hidden bg-bw-navy text-white h-100">
                <div className="row g-0 align-items-center h-100">
                  <div className="col-7 p-4">
                    <span className="badge bg-bw-yellow text-bw-navy fw-bold mb-2">AUTOMOTIVE POWER</span>
                    <h4 className="text-white fw-bold mb-2">Car, Bike &amp; SUV Batteries</h4>
                    <p className="small opacity-75 mb-3">
                      High-cranking maintenance-free batteries with free installation across Pune.
                    </p>
                    <Link to="/shop?category=car-batteries" className="btn btn-sm btn-bw-accent">
                      Shop Automotive <ArrowRight size={14} className="ms-1" />
                    </Link>
                  </div>
                  <div className="col-5 bg-bw-light p-3 d-flex align-items-center justify-content-center h-100">
                    <img
                      src="/images/prod-car-battery.jpg"
                      alt="Car and SUV Batteries"
                      className="img-fluid rounded"
                      style={{ maxHeight: '160px', objectFit: 'contain' }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="bw-card overflow-hidden h-100">
                <div className="row g-0 align-items-center h-100">
                  <div className="col-6 p-4">
                    <span className="badge bg-bw-navy text-bw-yellow fw-bold mb-2">HOME &amp; SOLAR BACKUP</span>
                    <h4 className="text-bw-navy fw-bold mb-2">Inverters &amp; Tubular Batteries</h4>
                    <p className="small text-muted mb-3">
                      Pure sine wave Home UPS systems &amp; long-backup solar tubular batteries.
                    </p>
                    <Link to="/shop?category=inverter-batteries" className="btn btn-sm btn-bw-primary">
                      Explore Inverters <ArrowRight size={14} className="ms-1" />
                    </Link>
                  </div>
                  <div className="col-6 h-100">
                    <img
                      src="/images/banner-inverter-solar.jpg"
                      alt="Home UPS and Solar Tubular Batteries"
                      className="w-100 h-100"
                      style={{ minHeight: '200px', objectFit: 'cover' }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="mb-1">Shop by Battery Category</h2>
              <p className="text-muted mb-0">Select your vehicle or power backup application</p>
            </div>
            <Link to="/shop" className="btn btn-sm btn-bw-outline">View All</Link>
          </div>
          <div className="row g-3">
            {categories.map((cat) => (
              <div key={cat.id} className="col-6 col-md-4 col-lg-3">
                <Link to={`/shop?category=${cat.slug}`} className="text-decoration-none">
                  <div className="bw-card bw-card-hover p-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      {cat.imageUrl ? (
                        <img
                          src={resolveAssetUrl(cat.imageUrl)}
                          alt={cat.name}
                          className="img-fluid rounded mb-3 bw-img-zoom"
                          style={{ height: '100px', objectFit: 'contain', width: '100%' }}
                        />
                      ) : (
                        <div className="bg-bw-light rounded-3 p-3 d-inline-flex text-bw-navy mb-3">
                          <BatteryCharging size={28} />
                        </div>
                      )}
                      <h6 className="fw-bold mb-1">{cat.name}</h6>
                      {cat.description && (
                        <p className="small text-muted mb-0 text-truncate">{cat.description}</p>
                      )}
                    </div>
                    <div className="small fw-semibold text-bw-navy mt-3">
                      Explore <ArrowRight size={14} />
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-5 bg-bw-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="mb-1">Featured Batteries &amp; Inverters</h2>
              <p className="text-muted mb-0">Popular genuine products available in Pune</p>
            </div>
            <Link to="/shop" className="btn btn-sm btn-bw-primary">Browse Catalogue</Link>
          </div>

          {loading ? (
            <div className="text-center py-5 text-muted">Loading products...</div>
          ) : featuredProducts.length === 0 ? (
            <div className="bw-card p-5 text-center">
              <BatteryCharging size={40} className="text-muted mb-2" />
              <h5 className="mb-1">No Featured Products Yet</h5>
              <p className="text-muted mb-3">Products added and marked as featured in the admin dashboard will appear here.</p>
              <Link to="/shop" className="btn btn-bw-primary">Go to Shop</Link>
            </div>
          ) : (
            <div className="row g-4">
              {featuredProducts.map((product) => (
                <div key={product.id} className="col-sm-6 col-lg-3">
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Parallax Emergency & Power Showcase */}
      <section
        className="bw-parallax py-5 text-white"
        style={{
          backgroundImage: `linear-gradient(120deg, rgba(36, 4, 10, 0.85), rgba(13, 38, 24, 0.85)), url('/images/hero-batteries.jpg')`,
        }}
      >
        <div className="container py-lg-4">
          <div className="bw-glass-card p-4 p-lg-5">
            <div className="row align-items-center g-4">
              <div className="col-md-3 text-center">
                <AnimatedBatteryGraphic />
              </div>
              <div className="col-md-6 text-center text-md-start">
                <span className="badge bg-bw-yellow text-bw-navy fw-bold mb-2">PARALLAX POWER GUARANTEE</span>
                <h2 className="text-white mb-2">Stuck with a Dead Battery in Pune?</h2>
                <p className="opacity-75 mb-0">
                  Our mobile service vans carry genuine Exide, Amaron &amp; Luminous batteries with digital load testers for instant doorstep replacement.
                </p>
              </div>
              <div className="col-md-3 text-center text-md-end">
                <Link to="/book-service" className="btn btn-bw-accent btn-lg w-100 w-md-auto">
                  Emergency Assist
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Smart Home Inverter & Battery Backup Calculator */}
      <InverterBackupCalculator />

      {/* 4-Step Express Doorstep Process */}
      <section className="py-5 bg-bw-light">
        <div className="container">
          <div className="text-center mb-4">
            <span className="badge bg-bw-navy text-bw-yellow fw-bold mb-2">HOW IT WORKS</span>
            <h2 className="mb-1">Express 4-Step Doorstep Battery Service</h2>
            <p className="text-muted mb-0">From vehicle match to certified installation in under 60 minutes across Pune</p>
          </div>
          <div className="row g-4">
            {[
              { step: '01', title: 'Select Vehicle or Model', desc: 'Use our instant finder for your exact bike, car, SUV, or inverter.' },
              { step: '02', title: '45-Min Van Dispatch', desc: 'Our Pune mobile technician leaves with your factory-sealed battery.' },
              { step: '03', title: 'Free Health & Load Check', desc: 'Alternator charging & terminal cleaning included at no extra cost.' },
              { step: '04', title: 'Warranty & Old Exchange', desc: 'Get official manufacturer warranty card & instant old battery value.' },
            ].map((item) => (
              <div key={item.step} className="col-sm-6 col-lg-3">
                <div className="bw-card bw-card-hover p-4 h-100">
                  <span className="badge bg-bw-yellow text-bw-navy fw-bold fs-6 mb-3 px-3 py-2 rounded-pill">
                    Step {item.step}
                  </span>
                  <h5 className="fw-bold mb-2">{item.title}</h5>
                  <p className="small text-muted mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-4">
            <h2 className="mb-1">Why Choose Us</h2>
            <p className="text-muted">Reliable automotive &amp; backup power expertise in Pune</p>
          </div>
          <div className="row g-4">
            {whyChooseUs.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="col-md-6 col-lg-4">
                  <div className="bw-card p-4 h-100">
                    <div className="bg-bw-navy text-bw-yellow p-2 rounded-3 d-inline-flex mb-3">
                      <Icon size={22} />
                    </div>
                    <h5 className="fw-bold mb-2">{item.title}</h5>
                    <p className="text-muted small mb-0">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-5 bg-bw-light">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-4">
            <div>
              <h2 className="mb-1">Battery &amp; Inverter Services</h2>
              <p className="text-muted mb-0">Doorstep installation, diagnostics &amp; repair across Pune</p>
            </div>
            <Link to="/book-service" className="btn btn-sm btn-bw-accent">Book Service</Link>
          </div>
          <div className="row g-3">
            {services.map((srv) => (
              <div key={srv.id} className="col-md-6 col-lg-4">
                <div className="bw-card p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <h5 className="fw-bold mb-0">{srv.name}</h5>
                      {srv.estimatedDuration && (
                        <span className="badge bg-light text-dark border">{srv.estimatedDuration}</span>
                      )}
                    </div>
                    <p className="small text-muted mb-3">{srv.description}</p>
                  </div>
                  <div className="d-flex justify-content-between align-items-center pt-2 border-top">
                    <span className="small fw-semibold text-bw-navy">
                      {Number(srv.baseFee) > 0 ? `Inspection/Visit: ₹${Number(srv.baseFee)}` : 'Free with Battery Purchase'}
                    </span>
                    <Link to={`/book-service?service=${srv.slug}`} className="btn btn-sm btn-bw-outline">
                      Schedule
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Active Offers Section */}
      {offers.length > 0 && (
        <section className="py-5">
          <div className="container">
            <div className="d-flex justify-content-between align-items-end mb-4">
              <div>
                <h2 className="mb-1">Active Promotional Offers</h2>
                <p className="text-muted mb-0">Limited-time deals &amp; coupon codes</p>
              </div>
              <Link to="/offers" className="btn btn-sm btn-bw-outline">All Offers</Link>
            </div>
            <div className="row g-4">
              {offers.slice(0, 3).map((offer) => (
                <div key={offer.id} className="col-md-4">
                  <div className="bw-card bw-card-hover overflow-hidden h-100 d-flex flex-column border-warning">
                    {offer.bannerUrl && (
                      <img
                        src={resolveAssetUrl(offer.bannerUrl)}
                        alt={offer.title}
                        className="w-100"
                        style={{ height: '150px', objectFit: 'cover' }}
                      />
                    )}
                    <div className="p-4 d-flex flex-column flex-grow-1">
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge bg-bw-yellow text-bw-navy fw-bold">
                          {offer.discountType === 'PERCENTAGE' ? `${offer.discountValue}% OFF` : `₹${offer.discountValue} OFF`}
                        </span>
                        <span className="small text-muted">Till {offer.expiryDate}</span>
                      </div>
                      <h5 className="fw-bold mb-2">{offer.title}</h5>
                      <p className="small text-muted mb-3 flex-grow-1">{offer.description}</p>
                      <div className="mt-auto">
                        {offer.couponCode && (
                          <button
                            type="button"
                            onClick={() => handleCopyCoupon(offer.couponCode)}
                            className="btn btn-sm btn-light border w-100 fw-bold text-bw-navy mb-2"
                          >
                            {copiedCode === offer.couponCode ? 'Copied Code!' : `Code: ${offer.couponCode} (Click to Copy)`}
                          </button>
                        )}
                        <Link to="/shop" className="btn btn-sm btn-bw-primary w-100">
                          Shop Eligible Batteries <ArrowRight size={14} className="ms-1" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Brand Campaign & Ambassador Spotlight */}
      <section className="py-5 bg-bw-navy text-white">
        <div className="container">
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <span className="badge bg-bw-yellow text-bw-navy fw-bold mb-2">AUTHORISED DEALER CAMPAIGN</span>
              <h2 className="text-white mb-3">National Brands. Local Pune Trust.</h2>
              <p className="opacity-75 mb-4">
                Experience the reliability of India&apos;s leading battery manufacturers—engineered for extreme Indian summers, bumper-to-bumper traffic, and uninterrupted home power backup.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <Link to="/shop?brand=amaron" className="btn btn-sm btn-bw-accent">Explore Amaron</Link>
                <Link to="/shop?brand=exide" className="btn btn-sm btn-outline-light">Explore Exide</Link>
                <Link to="/shop?brand=luminous" className="btn btn-sm btn-outline-light">Explore Luminous</Link>
              </div>
            </div>
            <div className="col-lg-7">
              <div className="row g-3">
                <div className="col-sm-6">
                  <div className="bw-card bg-white text-dark overflow-hidden h-100 bw-card-hover">
                    <img src="/images/prod-car-battery.jpg" alt="Amaron & Exide Automotive Campaign" className="w-100 bg-bw-light bw-img-zoom" style={{ height: '180px', objectFit: 'contain', padding: '12px' }} />
                    <div className="p-3">
                      <span className="badge bg-success mb-1">Lasts Long, Really Long</span>
                      <h6 className="fw-bold text-bw-navy mb-1">Zero-Maintenance Automotive Range</h6>
                      <p className="small text-muted mb-0">High-cranking silver alloy &amp; VRLA batteries for cars, bikes, and SUVs.</p>
                    </div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="bw-card bg-white text-dark overflow-hidden h-100 bw-card-hover">
                    <img src="/images/banner-inverter-solar.jpg" alt="Luminous Home UPS & Solar Campaign" className="w-100 bw-img-zoom" style={{ height: '180px', objectFit: 'cover' }} />
                    <div className="p-3">
                      <span className="badge bg-primary mb-1">Khushiyon Ka Ghar</span>
                      <h6 className="fw-bold text-bw-navy mb-1">Pure Sine Wave Home &amp; Solar</h6>
                      <p className="small text-muted mb-0">Silent, appliance-safe Home UPS &amp; tall tubular solar backup systems.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Technicians & Happy Pune Clients Showcase */}
      <section className="py-5">
        <div className="container">
          <div className="text-center mb-4">
            <span className="badge bg-bw-yellow text-bw-navy fw-bold mb-2">ON-SITE EXPERTISE</span>
            <h2 className="mb-1">Certified Technicians &amp; Happy Pune Customers</h2>
            <p className="text-muted mb-0">Doorstep battery replacement, alternator testing &amp; neat Home UPS installations</p>
          </div>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="bw-card overflow-hidden h-100">
                <img src="/images/banner-inverter-solar.jpg" alt="Home UPS & Inverter Installation in Pune" className="w-100" style={{ height: '210px', objectFit: 'cover' }} />
                <div className="p-3">
                  <h6 className="fw-bold mb-1">Clean Home UPS &amp; Solar Setup</h6>
                  <p className="small text-muted mb-0">Neat wiring, load balancing, and tubular battery installation for Pune apartments &amp; villas.</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="bw-card overflow-hidden h-100">
                <img src="/images/prod-car-battery.jpg" alt="Doorstep Car Battery Testing & Replacement" className="w-100 bg-bw-light" style={{ height: '210px', objectFit: 'contain', padding: '12px' }} />
                <div className="p-3">
                  <h6 className="fw-bold mb-1">Doorstep Car &amp; SUV Fitment</h6>
                  <p className="small text-muted mb-0">Alternator voltage check, terminal cleaning, and zero-error ECU-safe battery replacement.</p>
                </div>
              </div>
            </div>
            <div className="col-md-4">
              <div className="bw-card overflow-hidden h-100">
                <img src="/images/prod-bike-battery.jpg" alt="Two-Wheeler Battery Replacement" className="w-100 bg-bw-light" style={{ height: '210px', objectFit: 'contain', padding: '12px' }} />
                <div className="p-3">
                  <h6 className="fw-bold mb-1">Two-Wheeler &amp; Fleet Support</h6>
                  <p className="small text-muted mb-0">Fast sealed VRLA battery replacement for scooters, motorcycles, and commercial fleets.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      {reviews.length > 0 && (
        <section className="py-5 bg-bw-light">
          <div className="container">
            <h2 className="text-center mb-4">Customer Testimonials</h2>
            <div className="row g-4">
              {reviews.slice(0, 3).map((rev) => (
                <div key={rev.id} className="col-md-4">
                  <div className="bw-card p-4 h-100">
                    <div className="d-flex gap-1 text-warning mb-2">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={16} fill="currentColor" />
                      ))}
                    </div>
                    <p className="small mb-3">&ldquo;{rev.comment}&rdquo;</p>
                    <div className="fw-bold small text-bw-navy">{rev.customerName}</div>
                    <div className="text-muted" style={{ fontSize: '12px' }}>
                      {rev.location}{rev.productName ? ` • ${rev.productName}` : ''}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Contact & Map Section */}
      <section className="py-5">
        <div className="container">
          <div className="bw-card p-4 p-lg-5">
            <div className="row g-4 align-items-center">
              <div className="col-lg-5">
                <h2 className="mb-3">Visit or Contact Us in Pune</h2>
                <div className="d-flex flex-column gap-3 mb-4">
                  <div className="d-flex gap-2">
                    <MapPin size={20} className="text-bw-navy flex-shrink-0" />
                    <div>
                      <div className="fw-semibold">Address</div>
                      <div className="small text-muted">{settings.business_address || 'Pune, Maharashtra, India'}</div>
                    </div>
                  </div>
                  <div className="d-flex gap-2">
                    <Clock size={20} className="text-bw-navy flex-shrink-0" />
                    <div>
                      <div className="fw-semibold">Working Hours</div>
                      <div className="small text-muted">{settings.working_hours}</div>
                    </div>
                  </div>
                  {settings.contact_phone && (
                    <div className="d-flex gap-2">
                      <Phone size={20} className="text-bw-navy flex-shrink-0" />
                      <div>
                        <div className="fw-semibold">Phone</div>
                        <a href={`tel:${settings.contact_phone}`} className="small text-decoration-none">{settings.contact_phone}</a>
                      </div>
                    </div>
                  )}
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/contact" className="btn btn-bw-primary">Send Enquiry</Link>
                  <a
                    href={whatsappLink}
                    target={whatsappNum ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="btn btn-success d-inline-flex align-items-center gap-1"
                  >
                    <MessageCircle size={16} /> WhatsApp Us
                  </a>
                </div>
              </div>
              <div className="col-lg-7">
                {settings.google_maps_embed_url ? (
                  <div className="ratio ratio-16x9 rounded-3 overflow-hidden border">
                    <iframe
                      src={settings.google_maps_embed_url}
                      title="Business Location Map"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                ) : (
                  <div className="bg-bw-light rounded-3 p-5 text-center border">
                    <MapPin size={36} className="text-bw-navy mb-2" />
                    <div className="fw-semibold">Pune Service Coverage</div>
                    <div className="small text-muted">{settings.delivery_areas}</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
