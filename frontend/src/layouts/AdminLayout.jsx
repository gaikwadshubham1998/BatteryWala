import { useState, useEffect, useCallback } from 'react';
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  Tags,
  Boxes,
  ShoppingBag,
  CalendarClock,
  Car,
  Users,
  Percent,
  MessageSquare,
  FileBarChart,
  Settings,
  LogOut,
  Sun,
  Moon,
  BatteryCharging,
  RefreshCw,
  ShieldCheck,
  Bell,
  CheckCheck,
  Database,
  Menu,
  X,
  ExternalLink,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function AdminLayout() {
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('bw_admin_dark') === 'true');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [bellOpen, setBellOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    setBellOpen(false);
  }, [location.pathname]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await api.get('/admin/notifications');
      setNotifications(res.data?.items || []);
      setUnreadCount(res.data?.unreadCount || 0);
    } catch {
      // Ignore transient errors
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
    const timer = setInterval(fetchNotifications, 15000);
    return () => clearInterval(timer);
  }, [fetchNotifications]);

  const markRead = async (n) => {
    if (!n.read) {
      await api.patch(`/admin/notifications/${n.id}/read`);
      fetchNotifications();
    }
    setBellOpen(false);
    if (n.type === 'NEW_ORDER') navigate('/admin/orders');
    else if (n.type === 'NEW_BOOKING') navigate('/admin/bookings');
  };

  const markAllRead = async () => {
    await api.post('/admin/notifications/read-all');
    fetchNotifications();
  };

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    localStorage.setItem('bw_admin_dark', String(next));
  };

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true },
    { to: '/admin/products', icon: Package, label: 'Products' },
    { to: '/admin/categories-brands', icon: Tags, label: 'Categories & Brands' },
    { to: '/admin/inventory', icon: Boxes, label: 'Inventory' },
    { to: '/admin/compatibility', icon: Car, label: 'Compatibility' },
    { to: '/admin/orders', icon: ShoppingBag, label: 'Orders' },
    { to: '/admin/bookings', icon: CalendarClock, label: 'Service Bookings' },
    { to: '/admin/exchange', icon: RefreshCw, label: 'Old Battery Exchange' },
    { to: '/admin/warranty', icon: ShieldCheck, label: 'Warranty Claims' },
    { to: '/admin/customers', icon: Users, label: 'Customers' },
    { to: '/admin/offers-reviews', icon: Percent, label: 'Offers & Reviews' },
    { to: '/admin/enquiries', icon: MessageSquare, label: 'Enquiries' },
    { to: '/admin/reports', icon: FileBarChart, label: 'Reports' },
    { to: '/admin/database', icon: Database, label: 'Database & Backup' },
    { to: '/admin/settings', icon: Settings, label: 'Website Settings' },
  ];

  const renderSidebarContent = (isMobile = false) => (
    <>
      <div className="d-flex align-items-center justify-content-between gap-2 mb-4 px-2">
        <div className="d-flex align-items-center gap-2">
          <span className="bg-bw-yellow text-bw-navy p-2 rounded-3 d-inline-flex">
            <BatteryCharging size={20} />
          </span>
          <div>
            <div className="fw-bold font-heading text-white">Admin Portal</div>
            <div className="small opacity-75" style={{ fontSize: '11px' }}>Operations &amp; E-Commerce</div>
          </div>
        </div>
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="btn btn-sm btn-outline-light border-0 p-1 d-inline-flex"
            aria-label="Close navigation menu"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <nav className="nav nav-pills flex-column flex-nowrap gap-1 flex-grow-1 overflow-y-auto overflow-x-hidden admin-sidebar-nav">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => isMobile && setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `nav-link d-flex align-items-center gap-2 py-2 px-3 small ${
                  isActive ? 'bg-bw-yellow text-bw-navy fw-bold' : 'text-white-50'
                }`
              }
            >
              <Icon size={16} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="pt-3 border-top border-secondary border-opacity-25 mt-2">
        <button
          type="button"
          onClick={handleLogout}
          className="btn btn-outline-light btn-sm w-100 d-flex align-items-center justify-content-center gap-2"
        >
          <LogOut size={15} /> Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className={`admin-shell d-flex ${darkMode ? 'admin-dark' : ''}`}>
      {/* Desktop Sidebar */}
      <aside
        className="text-white d-none d-lg-flex flex-column p-3 flex-shrink-0"
        style={{ width: '250px', backgroundColor: 'var(--admin-sidebar)' }}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="admin-mobile-backdrop d-lg-none"
          onClick={() => setMobileMenuOpen(false)}
          role="presentation"
        >
          <aside
            className="admin-mobile-drawer text-white d-flex flex-column p-3"
            style={{ backgroundColor: 'var(--admin-sidebar)' }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <header
          className="admin-card rounded-0 border-start-0 border-end-0 border-top-0 px-3 px-md-4 py-2 py-md-3 d-flex justify-content-between align-items-center gap-2 sticky-top"
          style={{ zIndex: 1030 }}
        >
          <div className="d-flex align-items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="btn btn-sm btn-outline-secondary d-lg-none d-inline-flex align-items-center justify-content-center px-2 py-1"
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>
            <span className="fw-semibold text-truncate">
              <span className="d-none d-sm-inline">Welcome, </span>
              {user?.fullName || 'Admin'}
            </span>
          </div>
          <div className="d-flex align-items-center gap-2 position-relative flex-shrink-0">
            {/* Notification Bell */}
            <div className="position-relative">
              <button
                type="button"
                onClick={() => setBellOpen((o) => !o)}
                className="btn btn-sm btn-outline-secondary position-relative d-flex align-items-center"
                aria-label="Notifications"
              >
                <Bell size={16} />
                {unreadCount > 0 && (
                  <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '10px' }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {bellOpen && (
                <div
                  className="admin-card shadow-lg position-absolute end-0 mt-2 p-0 overflow-hidden"
                  style={{ width: 'min(320px, calc(100vw - 1.5rem))', zIndex: 1060 }}
                >
                  <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom">
                    <span className="fw-bold small">Notifications ({unreadCount} unread)</span>
                    {unreadCount > 0 && (
                      <button type="button" onClick={markAllRead} className="btn btn-link btn-sm p-0 text-decoration-none d-flex align-items-center gap-1" style={{ fontSize: '11px' }}>
                        <CheckCheck size={13} /> Mark all read
                      </button>
                    )}
                  </div>
                  <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {notifications.length === 0 ? (
                      <div className="p-3 text-center small text-muted">No notifications yet.</div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => markRead(n)}
                          className={`w-100 text-start btn btn-link text-decoration-none p-3 border-bottom rounded-0 ${!n.read ? 'bg-warning bg-opacity-10' : ''}`}
                        >
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-bold small text-body">{n.title}</span>
                            {!n.read && <span className="badge bg-danger" style={{ fontSize: '9px' }}>NEW</span>}
                          </div>
                          <div className="small text-muted">{n.message}</div>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleDark}
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1"
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {darkMode ? <Sun size={15} /> : <Moon size={15} />}
              <span className="d-none d-sm-inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm btn-bw-outline d-inline-flex align-items-center gap-1"
            >
              <ExternalLink size={14} className="d-sm-none" />
              <span className="d-none d-sm-inline">View Storefront</span>
              <span className="d-sm-none">Store</span>
            </a>
          </div>
        </header>

        <div className="p-3 p-md-4 flex-grow-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
