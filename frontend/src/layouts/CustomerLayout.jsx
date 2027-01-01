import { useState, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BatteryCharging,
  Search,
  ShoppingCart,
  User,
  Menu,
  Home,
  Store,
  Wrench,
  MessageCircle,
  Phone,
  MapPin,
  Clock,
} from 'lucide-react';
import { useSettings } from '../context/SettingsContext';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { resolveAssetUrl } from '../services/api';

export default function CustomerLayout() {
  const { settings } = useSettings();
  const { cart } = useCart();
  const { isAuthenticated, user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    document.body.classList.add('customer-shell');
    return () => document.body.classList.remove('customer-shell');
  }, []);

  useEffect(() => {
    const navEl = document.getElementById('mainNav');
    if (navEl && navEl.classList.contains('show')) {
      navEl.classList.remove('show');
      const toggler = document.querySelector('[data-bs-target="#mainNav"]');
      if (toggler) toggler.setAttribute('aria-expanded', 'false');
    }
  }, [location.pathname, location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/shop');
    }
  };

  const whatsappNum = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');
  const whatsappLink = whatsappNum
    ? `https://wa.me/${whatsappNum.length === 10 ? '91' + whatsappNum : whatsappNum}?text=${encodeURIComponent('Hello, I would like to enquire about a battery / power solution.')}`
    : '/contact';

  return (
    <div className="d-flex flex-column min-vh-100 customer-shell-root">
      {/* Top Utility Bar */}
      <div className="bg-bw-navy text-white py-1 small d-none d-lg-block border-bottom border-secondary border-opacity-25">
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-flex gap-4">
            <span className="d-flex align-items-center gap-1 opacity-75">
              <MapPin size={13} className="text-bw-yellow" /> {settings.business_address || 'Pune, Maharashtra'}
            </span>
            <span className="d-flex align-items-center gap-1 opacity-75">
              <Clock size={13} className="text-bw-yellow" /> {settings.working_hours || 'Mon - Sun: 9:00 AM - 9:00 PM'}
            </span>
          </div>
          <div className="d-flex gap-3 align-items-center">
            {settings.contact_phone && (
              <a href={`tel:${settings.contact_phone}`} className="text-white text-decoration-none d-flex align-items-center gap-1">
                <Phone size={13} className="text-bw-yellow" /> {settings.contact_phone}
              </a>
            )}
            <Link to="/track-order" className="text-bw-yellow text-decoration-none fw-semibold">
              Track Order / Booking
            </Link>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky-top bg-white border-bottom shadow-sm">
        <nav className="navbar navbar-expand-xl py-2 bw-navbar">
          <div className="container">
            <Link className="navbar-brand d-flex align-items-center gap-2 fw-bold text-bw-navy me-2 me-xl-3 min-w-0" to="/">
              <img
                src={settings.logo_url ? resolveAssetUrl(settings.logo_url) : '/images/logo.svg'}
                alt={settings.business_name}
                height="38"
                className="flex-shrink-0 bw-navbar-logo"
              />
              <span className="font-heading fs-5 text-truncate" style={{ letterSpacing: '-0.02em' }}>
                {settings.business_name || 'BatteryWala Pune'}
              </span>
            </Link>

            <div className="d-flex align-items-center gap-2 d-xl-none flex-shrink-0">
              <Link to="/cart" className="btn btn-sm btn-light position-relative me-1">
                <ShoppingCart size={18} />
                {cart.itemCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                    {cart.itemCount}
                  </span>
                )}
              </Link>
              <button
                className="navbar-toggler border-0"
                type="button"
                data-bs-toggle="collapse"
                data-bs-target="#mainNav"
                aria-label="Toggle navigation"
              >
                <Menu size={22} />
              </button>
            </div>

            <div className="collapse navbar-collapse" id="mainNav">
              <ul className="navbar-nav mx-auto mb-2 mb-xl-0 gap-xl-1 fw-medium text-xl-nowrap">
                <li className="nav-item">
                  <NavLink className="nav-link" to="/">Home</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/shop">Shop Batteries</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/shop?category=home-ups">Inverter &amp; UPS</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/book-service">Services</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/offers">Offers</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/about">About Us</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="nav-link" to="/contact">Contact Us</NavLink>
                </li>
              </ul>

              <form onSubmit={handleSearch} className="d-flex bw-navbar-search-form me-xl-2 my-2 my-xl-0 flex-shrink-0" role="search">
                <div className="input-group input-group-sm bw-navbar-search w-100">
                  <input
                    id="navbarSearch"
                    name="q"
                    type="search"
                    className="form-control"
                    placeholder="Search battery or model..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <button className="btn btn-bw-primary" type="submit" aria-label="Search">
                    <Search size={15} />
                  </button>
                </div>
              </form>

              <div className="d-flex flex-column flex-xl-row align-items-stretch align-items-xl-center gap-2 mt-2 mt-xl-0 flex-shrink-0">
                <Link to="/find-battery" className="btn btn-sm btn-bw-accent text-nowrap">
                  Find Your Battery
                </Link>
                <Link to="/cart" className="btn btn-sm btn-light position-relative d-none d-xl-inline-flex align-items-center">
                  <ShoppingCart size={18} />
                  {cart.itemCount > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                      {cart.itemCount}
                    </span>
                  )}
                </Link>
                <Link
                  to={isAuthenticated ? '/account' : '/login'}
                  className="btn btn-sm btn-bw-outline d-inline-flex align-items-center justify-content-center gap-1"
                >
                  <User size={15} />
                  <span className="d-inline d-xl-none d-xxl-inline">{isAuthenticated ? user?.fullName?.split(' ')[0] : 'Account'}</span>
                </Link>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-grow-1">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-bw-navy text-white pt-5 pb-4 mt-5">
        <div className="container">
          <div className="row g-4">
            <div className="col-lg-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <span className="bg-bw-yellow text-bw-navy p-2 rounded-3 d-inline-flex">
                  <BatteryCharging size={20} />
                </span>
                <span className="fs-5 fw-bold font-heading">{settings.business_name}</span>
              </div>
              <p className="small opacity-75 mb-3">
                {settings.business_tagline || 'Powering Every Journey. Energising Every Home.'}
              </p>
              <div className="small opacity-75">
                <div className="mb-1"><MapPin size={14} className="text-bw-yellow me-1" /> {settings.business_address}</div>
                {settings.contact_phone && <div className="mb-1"><Phone size={14} className="text-bw-yellow me-1" /> {settings.contact_phone}</div>}
                <div><Clock size={14} className="text-bw-yellow me-1" /> {settings.working_hours}</div>
              </div>
            </div>

            <div className="col-6 col-lg-2">
              <h6 className="text-bw-yellow mb-3">Quick Links</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2">
                <li><Link to="/shop" className="text-white-50 text-decoration-none">Shop Batteries</Link></li>
                <li><Link to="/find-battery" className="text-white-50 text-decoration-none">Battery Finder</Link></li>
                <li><Link to="/book-service" className="text-white-50 text-decoration-none">Book Service</Link></li>
                <li><Link to="/exchange" className="text-white-50 text-decoration-none">Old Battery Exchange</Link></li>
                <li><Link to="/warranty" className="text-white-50 text-decoration-none">Warranty Support</Link></li>
              </ul>
            </div>

            <div className="col-6 col-lg-3">
              <h6 className="text-bw-yellow mb-3">Pune Battery Categories</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2">
                <li><Link to="/pune/car-battery-shop" className="text-white-50 text-decoration-none">Car Battery Shop in Pune</Link></li>
                <li><Link to="/pune/bike-battery-shop" className="text-white-50 text-decoration-none">Bike Battery Shop in Pune</Link></li>
                <li><Link to="/pune/inverter-battery-shop" className="text-white-50 text-decoration-none">Inverter Battery Shop Pune</Link></li>
                <li><Link to="/pune/doorstep-battery-installation" className="text-white-50 text-decoration-none">Doorstep Installation Pune</Link></li>
              </ul>
            </div>

            <div className="col-lg-3">
              <h6 className="text-bw-yellow mb-3">Customer Support</h6>
              <ul className="list-unstyled small d-flex flex-column gap-2">
                <li><Link to="/track-order" className="text-white-50 text-decoration-none">Track Order / Booking</Link></li>
                <li><Link to="/account" className="text-white-50 text-decoration-none">My Account</Link></li>
                <li><Link to="/about" className="text-white-50 text-decoration-none">About Us</Link></li>
                <li><Link to="/contact" className="text-white-50 text-decoration-none">Contact Us</Link></li>
              </ul>
            </div>
          </div>

          <hr className="border-secondary border-opacity-25 my-4" />
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-center small opacity-75">
            <div>&copy; {new Date().getFullYear()} {settings.business_name}. All rights reserved.</div>
            <div>Pune, Maharashtra, India</div>
          </div>
        </div>
      </footer>

      {/* Floating WhatsApp Button (Desktop/Tablet; mobile uses sticky bottom nav) */}
      <a
        href={whatsappLink}
        target={whatsappNum ? '_blank' : undefined}
        rel={whatsappNum ? 'noopener noreferrer' : undefined}
        className="bw-whatsapp-float d-none d-lg-flex"
        aria-label="Chat on WhatsApp"
      >
        <MessageCircle size={26} />
      </a>

      {/* Mobile Sticky Bottom Navigation */}
      <nav className="bw-mobile-bottom-nav d-lg-none" aria-label="Mobile navigation">
        <NavLink to="/" end><Home size={18} /><span>Home</span></NavLink>
        <NavLink to="/shop"><Store size={18} /><span>Shop</span></NavLink>
        <NavLink to="/book-service"><Wrench size={18} /><span>Book Service</span></NavLink>
        <a href={whatsappLink} target={whatsappNum ? '_blank' : undefined} rel="noopener noreferrer">
          <MessageCircle size={18} /><span>WhatsApp</span>
        </a>
        <NavLink to={isAuthenticated ? '/account' : '/login'}><User size={18} /><span>Account</span></NavLink>
      </nav>
    </div>
  );
}
