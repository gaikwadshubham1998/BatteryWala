import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import SeoHead from '../components/SeoHead';

export default function CustomerLoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : form;
      const res = await api.post(endpoint, payload);
      login(res.data.token, res.data.user);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <SeoHead title="Customer Account Sign In / Register" canonicalPath="/login" />
      <div className="container py-5">
        <div className="bw-card p-4 p-md-5 mx-auto" style={{ maxWidth: '460px' }}>
          <div className="btn-group w-100 mb-4">
            <button
              type="button"
              className={`btn btn-sm ${mode === 'login' ? 'btn-bw-primary' : 'btn-outline-secondary'}`}
              onClick={() => { setMode('login'); setError(''); }}
            >
              Sign In
            </button>
            <button
              type="button"
              className={`btn btn-sm ${mode === 'register' ? 'btn-bw-primary' : 'btn-outline-secondary'}`}
              onClick={() => { setMode('register'); setError(''); }}
            >
              Create Account
            </button>
          </div>

          {error && <div className="alert alert-danger py-2 small">{error}</div>}

          <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
            {mode === 'register' && (
              <>
                <div>
                  <label className="form-label small fw-semibold">Full Name *</label>
                  <input type="text" className="form-control" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                </div>
                <div>
                  <label className="form-label small fw-semibold">Mobile Number *</label>
                  <input type="tel" className="form-control" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                </div>
              </>
            )}
            <div>
              <label className="form-label small fw-semibold">Email Address *</label>
              <input type="email" className="form-control" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="form-label small fw-semibold">Password *</label>
              <input type="password" className="form-control" required minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
            <button type="submit" disabled={loading} className="btn btn-bw-accent py-2 mt-2">
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Register'}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
