import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BatteryCharging, Lock, Mail } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data?.user?.role !== 'ROLE_ADMIN') {
        setError('Access denied. Administrator credentials required.');
        return;
      }
      login(res.data.token, res.data.user);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-bw-navy p-3">
      <div className="bw-card p-4 p-md-5 w-100" style={{ maxWidth: '420px' }}>
        <div className="text-center mb-4">
          <div className="bg-bw-navy text-bw-yellow p-3 rounded-circle d-inline-flex mb-3">
            <BatteryCharging size={28} />
          </div>
          <h4 className="mb-1">Administrator Sign In</h4>
          <p className="text-muted small mb-0">Secure access to business operations</p>
        </div>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold">Admin Email</label>
            <div className="input-group">
              <span className="input-group-text"><Mail size={16} /></span>
              <input
                type="email"
                className="form-control"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@company.com"
              />
            </div>
          </div>
          <div className="mb-4">
            <label className="form-label small fw-semibold">Password</label>
            <div className="input-group">
              <span className="input-group-text"><Lock size={16} /></span>
              <input
                type="password"
                className="form-control"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn btn-bw-primary w-100 py-2">
            {loading ? 'Signing in...' : 'Sign In to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
