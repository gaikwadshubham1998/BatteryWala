import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminExchangePage() {
  const [items, setItems] = useState([]);
  const [quotes, setQuotes] = useState({});

  const loadData = async () => {
    const res = await api.get('/admin/exchange?size=30');
    setItems(res.data?.content || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const submitQuote = async (id) => {
    const val = quotes[id];
    if (!val) return;
    await api.patch(`/admin/exchange/${id}`, { quotedAmount: Number(val), status: 'QUOTED' });
    loadData();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Old Battery Exchange Enquiries</h2>
      <div className="admin-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle small mb-0">
            <thead>
              <tr>
                <th>Ref #</th>
                <th>Customer</th>
                <th>Existing Battery</th>
                <th>Location</th>
                <th>Status</th>
                <th>Quotation (₹)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="fw-bold">{item.requestNumber}</td>
                  <td>{item.customerName}<br /><span className="text-muted">{item.customerPhone}</span></td>
                  <td>{item.existingBrand} - {item.batteryType} ({item.batteryCapacity || 'N/A'})</td>
                  <td>{item.location}</td>
                  <td><span className="badge bg-bw-navy">{item.status}</span></td>
                  <td>
                    <div className="input-group input-group-sm" style={{ maxWidth: '180px' }}>
                      <input
                        type="number"
                        className="form-control"
                        placeholder={item.quotedAmount || 'Enter ₹'}
                        value={quotes[item.id] ?? ''}
                        onChange={(e) => setQuotes({ ...quotes, [item.id]: e.target.value })}
                      />
                      <button type="button" className="btn btn-bw-primary" onClick={() => submitQuote(item.id)}>
                        Quote
                      </button>
                    </div>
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
