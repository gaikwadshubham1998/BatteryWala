import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState('');

  const loadCustomers = async (search = '') => {
    const url = search ? `/admin/customers?q=${encodeURIComponent(search)}&size=30` : '/admin/customers?size=30';
    const res = await api.get(url);
    setCustomers(res.data?.content || []);
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Customer Management</h2>
        <form
          onSubmit={(e) => { e.preventDefault(); loadCustomers(q); }}
          className="d-flex gap-2 flex-grow-1 flex-sm-grow-0"
          style={{ maxWidth: '340px' }}
        >
          <input
            type="search"
            className="form-control form-control-sm"
            placeholder="Search name, phone, email..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <button type="submit" className="btn btn-sm btn-bw-primary">Search</button>
        </form>
      </div>

      <div className="admin-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle small mb-0">
            <thead>
              <tr><th>Name</th><th>Phone</th><th>Email</th><th>Joined</th></tr>
            </thead>
            <tbody>
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="fw-semibold">{c.fullName}</td>
                  <td>{c.phone}</td>
                  <td>{c.email || '-'}</td>
                  <td>{c.createdAt ? new Date(c.createdAt).toLocaleDateString('en-IN') : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
