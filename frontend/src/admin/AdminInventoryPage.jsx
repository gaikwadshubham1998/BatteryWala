import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminInventoryPage() {
  const [items, setItems] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [adjustments, setAdjustments] = useState({});

  const loadData = async () => {
    const [invRes, txRes] = await Promise.all([
      api.get('/admin/inventory'),
      api.get('/admin/inventory/transactions?size=20'),
    ]);
    setItems(invRes.data || []);
    setTransactions(txRes.data?.content || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdjust = async (productId) => {
    const delta = Number(adjustments[productId] || 0);
    if (!delta) return;
    await api.post(`/admin/inventory/${productId}/adjust`, {
      adjustment: delta,
      notes: 'Manual admin stock adjustment',
    });
    setAdjustments((prev) => ({ ...prev, [productId]: '' }));
    loadData();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Inventory Management</h2>

      <div className="admin-card p-3 mb-4">
        <h6 className="mb-3">Stock Levels</h6>
        <div className="table-responsive">
          <table className="table table-hover align-middle small mb-0">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Product</th>
                <th>Available</th>
                <th>Reserved</th>
                <th>Sold</th>
                <th>Status</th>
                <th>Adjust Stock (+/-)</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.productId}>
                  <td>{item.sku}</td>
                  <td className="fw-semibold">{item.name}</td>
                  <td>{item.availableQuantity}</td>
                  <td>{item.reservedQuantity}</td>
                  <td>{item.soldQuantity}</td>
                  <td>
                    {item.lowStock ? (
                      <span className="badge bg-danger">Low Stock</span>
                    ) : (
                      <span className="badge bg-success">Healthy</span>
                    )}
                  </td>
                  <td>
                    <div className="input-group input-group-sm" style={{ maxWidth: '170px' }}>
                      <input
                        type="number"
                        className="form-control"
                        placeholder="+5 or -2"
                        value={adjustments[item.productId] || ''}
                        onChange={(e) => setAdjustments({ ...adjustments, [item.productId]: e.target.value })}
                      />
                      <button
                        type="button"
                        className="btn btn-bw-primary"
                        onClick={() => handleAdjust(item.productId)}
                      >
                        Apply
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="admin-card p-3">
        <h6 className="mb-3">Recent Stock Movements</h6>
        <div className="table-responsive">
          <table className="table table-sm small mb-0">
            <thead>
              <tr>
                <th>Product</th>
                <th>Type</th>
                <th>Change</th>
                <th>Previous &rarr; New</th>
                <th>Notes</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => (
                <tr key={tx.id}>
                  <td>{tx.product?.name}</td>
                  <td><span className="badge bg-secondary">{tx.transactionType}</span></td>
                  <td className={tx.quantityChange >= 0 ? 'text-success fw-bold' : 'text-danger fw-bold'}>
                    {tx.quantityChange >= 0 ? `+${tx.quantityChange}` : tx.quantityChange}
                  </td>
                  <td>{tx.previousAvailable} &rarr; {tx.newAvailable}</td>
                  <td>{tx.notes}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
