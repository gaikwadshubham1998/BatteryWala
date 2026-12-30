import { useEffect, useState } from 'react';
import api from '../services/api';

const WARRANTY_STATUSES = ['NEW', 'UNDER_REVIEW', 'ADDITIONAL_INFO_REQUIRED', 'APPROVED', 'REJECTED', 'RESOLVED'];

export default function AdminWarrantyPage() {
  const [claims, setClaims] = useState([]);

  const loadClaims = async () => {
    const res = await api.get('/admin/warranty?size=30');
    setClaims(res.data?.content || []);
  };

  useEffect(() => {
    loadClaims();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/warranty/${id}`, { status });
    loadClaims();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Warranty Claims</h2>
      <div className="admin-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle small mb-0">
            <thead>
              <tr>
                <th>Claim #</th>
                <th>Customer</th>
                <th>Battery &amp; Serial</th>
                <th>Invoice #</th>
                <th>Issue</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {claims.map((c) => (
                <tr key={c.id}>
                  <td className="fw-bold">{c.claimNumber}</td>
                  <td>{c.customerName}<br /><span className="text-muted">{c.customerPhone}</span></td>
                  <td>{c.productBrand} {c.batteryModel}<br /><span className="text-muted">S/N: {c.serialNumber}</span></td>
                  <td>{c.invoiceNumber}<br /><span className="text-muted">{c.purchaseDate}</span></td>
                  <td style={{ maxWidth: '240px' }}>{c.issueDescription}</td>
                  <td>
                    <select className="form-select form-select-sm" value={c.status} onChange={(e) => updateStatus(c.id, e.target.value)}>
                      {WARRANTY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
