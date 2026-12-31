import { useEffect, useState } from 'react';
import {
  IndianRupee,
  ShoppingBag,
  Clock,
  CheckCircle,
  Package,
  AlertTriangle,
  Users,
  MessageSquare,
  Wrench,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from 'recharts';
import api from '../services/api';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard/stats')
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-center py-5 text-muted">Loading dashboard metrics...</div>;
  if (!stats) return <div className="alert alert-warning">Unable to load dashboard statistics.</div>;

  const cards = [
    { label: 'Total Revenue', value: `₹${Number(stats.totalRevenue || 0).toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-success' },
    { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'text-primary' },
    { label: 'Pending Orders', value: stats.pendingOrders, icon: Clock, color: 'text-warning' },
    { label: 'Completed Orders', value: stats.completedOrders, icon: CheckCircle, color: 'text-success' },
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-info' },
    { label: 'Low Stock Alerts', value: stats.lowStockProducts, icon: AlertTriangle, color: 'text-danger' },
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users, color: 'text-primary' },
    { label: 'New Enquiries & Claims', value: stats.newEnquiries, icon: MessageSquare, color: 'text-warning' },
    { label: 'Pending Bookings', value: stats.pendingBookings, icon: Wrench, color: 'text-info' },
  ];

  return (
    <div>
      <h2 className="h4 mb-4">Business Overview</h2>

      <div className="row g-3 mb-4">
        {cards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="col-6 col-md-4 col-xl-3">
              <div className="admin-card p-3 h-100">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small text-muted fw-medium">{c.label}</span>
                  <Icon size={18} className={c.color} />
                </div>
                <div className="h4 fw-bold mb-0">{c.value}</div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="admin-card p-3 p-md-4 h-100">
            <h6 className="mb-3">Daily Revenue (Last 14 Days)</h6>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <AreaChart data={stats.dailySales || []}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="date" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#0B1F3A" fill="#FFD600" fillOpacity={0.35} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="admin-card p-3 p-md-4 h-100">
            <h6 className="mb-3">Category Revenue Performance</h6>
            {stats.categoryPerformance?.length > 0 ? (
              <div style={{ width: '100%', height: 280 }}>
                <ResponsiveContainer>
                  <BarChart data={stats.categoryPerformance}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="category" fontSize={11} />
                    <YAxis fontSize={12} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#0B1F3A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="text-muted small py-5 text-center">No category sales recorded yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
