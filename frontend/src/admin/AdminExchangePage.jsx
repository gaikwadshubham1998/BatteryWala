import { useEffect, useState } from 'react';
import { Save, Plus, RefreshCw } from 'lucide-react';
import api from '../services/api';

export default function AdminExchangePage() {
  const [rates, setRates] = useState([]);
  const [items, setItems] = useState([]);
  const [quotes, setQuotes] = useState({});
  const [rateEdits, setRateEdits] = useState({});
  const [savedMsg, setSavedMsg] = useState('');
  const [newRule, setNewRule] = useState({ categorySlug: '', label: '', exchangeAmount: 300, active: true });

  const loadData = async () => {
    const [rateRes, reqRes] = await Promise.all([
      api.get('/admin/exchange-rates'),
      api.get('/admin/exchange?size=30'),
    ]);
    const rateList = rateRes.data || [];
    setRates(rateList);
    const edits = {};
    rateList.forEach((r) => {
      edits[r.id] = { label: r.label, exchangeAmount: r.exchangeAmount, active: r.active };
    });
    setRateEdits(edits);
    setItems(reqRes.data?.content || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveRate = async (id) => {
    const edit = rateEdits[id];
    if (!edit) return;
    await api.put(`/admin/exchange-rates/${id}`, {
      label: edit.label,
      exchangeAmount: Number(edit.exchangeAmount),
      active: edit.active,
    });
    setSavedMsg('Exchange rate updated!');
    setTimeout(() => setSavedMsg(''), 2000);
    loadData();
  };

  const addRate = async (e) => {
    e.preventDefault();
    await api.post('/admin/exchange-rates', {
      ...newRule,
      exchangeAmount: Number(newRule.exchangeAmount),
    });
    setNewRule({ categorySlug: '', label: '', exchangeAmount: 300, active: true });
    loadData();
  };

  const submitQuote = async (id) => {
    const val = quotes[id];
    if (!val) return;
    await api.patch(`/admin/exchange/${id}`, { quotedAmount: Number(val), status: 'QUOTED' });
    loadData();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Old Battery Exchange Rates &amp; Enquiries</h2>

      {savedMsg && <div className="alert alert-success py-2 small">{savedMsg}</div>}

      {/* Configurable Exchange Rates */}
      <div className="admin-card p-3 p-md-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h5 className="mb-0">Category Exchange Rates (Shown to Customers at Purchase)</h5>
            <div className="small text-muted">
              Fix the deduction amount (e.g. Bike ₹250, Car ₹550) applied when customers choose Old Battery Exchange.
            </div>
          </div>
        </div>

        <div className="table-responsive mb-3">
          <table className="table table-sm table-hover align-middle small mb-0">
            <thead>
              <tr>
                <th>Category Slug</th>
                <th>Display Label</th>
                <th style={{ width: '140px' }}>Exchange Rate (₹)</th>
                <th>Active</th>
                <th className="text-end">Save</th>
              </tr>
            </thead>
            <tbody>
              {rates.map((r) => {
                const edit = rateEdits[r.id] || { label: r.label, exchangeAmount: r.exchangeAmount, active: r.active };
                return (
                  <tr key={r.id}>
                    <td className="text-muted">{r.categorySlug}</td>
                    <td>
                      <input
                        type="text"
                        className="form-control form-control-sm"
                        style={{ minWidth: '160px' }}
                        value={edit.label}
                        onChange={(e) =>
                          setRateEdits({ ...rateEdits, [r.id]: { ...edit, label: e.target.value } })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        className="form-control form-control-sm"
                        style={{ minWidth: '90px' }}
                        value={edit.exchangeAmount}
                        onChange={(e) =>
                          setRateEdits({ ...rateEdits, [r.id]: { ...edit, exchangeAmount: e.target.value } })
                        }
                      />
                    </td>
                    <td>
                      <input
                        type="checkbox"
                        className="form-check-input"
                        checked={edit.active}
                        onChange={(e) =>
                          setRateEdits({ ...rateEdits, [r.id]: { ...edit, active: e.target.checked } })
                        }
                      />
                    </td>
                    <td className="text-end">
                      <button type="button" onClick={() => saveRate(r.id)} className="btn btn-sm btn-bw-primary d-inline-flex align-items-center gap-1">
                        <Save size={13} /> Save
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <form onSubmit={addRate} className="row g-2 align-items-end pt-2 border-top">
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Category Slug</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. e-rickshaw-batteries"
              required
              value={newRule.categorySlug}
              onChange={(e) => setNewRule({ ...newRule, categorySlug: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-semibold mb-1">Label</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. E-Rickshaw Old Battery"
              required
              value={newRule.label}
              onChange={(e) => setNewRule({ ...newRule, label: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <label className="form-label small fw-semibold mb-1">Rate (₹)</label>
            <input
              type="number"
              min="0"
              className="form-control form-control-sm"
              required
              value={newRule.exchangeAmount}
              onChange={(e) => setNewRule({ ...newRule, exchangeAmount: e.target.value })}
            />
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-sm btn-bw-accent w-100 d-flex align-items-center justify-content-center gap-1">
              <Plus size={14} /> Add Rule
            </button>
          </div>
        </form>
      </div>

      {/* Standalone Exchange Enquiries */}
      <div className="admin-card p-3">
        <h5 className="mb-3">Customer Old Battery Exchange Enquiries ({items.length})</h5>
        {items.length === 0 ? (
          <div className="text-center py-4 text-muted small">
            <RefreshCw size={28} className="opacity-50 mb-2" />
            <div>No standalone exchange enquiries submitted yet. Customers can submit enquiries at <code>/exchange</code> or apply the fixed category exchange rate directly on any product page.</div>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
