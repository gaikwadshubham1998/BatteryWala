import { useEffect, useRef, useState } from 'react';
import { Printer, Plus, Trash2, X } from 'lucide-react';
import api from '../services/api';
import { useSettings } from '../context/SettingsContext';

const ORDER_STATUSES = [
  'PENDING', 'CONFIRMED', 'PROCESSING', 'READY_FOR_DISPATCH',
  'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'REFUNDED',
];

export default function AdminOrdersPage() {
  const { settings } = useSettings();
  const [orders, setOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [invoiceModal, setInvoiceModal] = useState(null);
  const detailRef = useRef(null);

  const handleSelectOrder = (order) => {
    setSelectedOrder(order);
    if (window.innerWidth < 992) {
      setTimeout(() => {
        detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
    }
  };

  const loadOrders = async () => {
    const url = filterStatus ? `/admin/orders?status=${filterStatus}&size=50` : '/admin/orders?size=50';
    const res = await api.get(url);
    setOrders(res.data?.content || []);
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const updateOrder = async (id, patch) => {
    const res = await api.patch(`/admin/orders/${id}`, patch);
    setSelectedOrder(res.data);
    loadOrders();
  };

  const openInvoiceEditor = (order) => {
    setInvoiceModal({
      businessName: settings.business_name || 'Pune Power & Battery Solutions',
      businessAddress: settings.business_address || 'Pune, Maharashtra, India',
      businessPhone: settings.contact_phone || '',
      businessEmail: settings.contact_email || '',
      businessGstin: '',
      invoiceNumber: `INV-${order.orderNumber}`,
      invoiceDate: order.createdAt ? new Date(order.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      orderNumber: order.orderNumber,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      customerAddress: `${order.deliveryAddress}, ${order.puneArea}, Pune - ${order.pincode}`,
      customerGstin: '',
      items: (order.items || []).map((i) => ({
        name: i.productName,
        sku: i.productSku || '',
        serialNumber: '',
        quantity: Number(i.quantity),
        unitPrice: Number(i.unitPrice),
      })),
      discountAmount: Number(order.discountAmount || 0),
      deliveryCharge: Number(order.deliveryCharge || 0),
      exchangeDeduction: 0,
      notes: '100% genuine sealed battery with manufacturer warranty card. Thank you for your business!',
    });
  };

  const updateInvItem = (idx, field, value) => {
    setInvoiceModal((prev) => {
      const nextItems = prev.items.map((item, i) =>
        i === idx ? { ...item, [field]: field === 'quantity' || field === 'unitPrice' ? Number(value) : value } : item
      );
      return { ...prev, items: nextItems };
    });
  };

  const addInvItem = () => {
    setInvoiceModal((prev) => ({
      ...prev,
      items: [...prev.items, { name: 'Installation / Service Charge', sku: 'SRV', serialNumber: '', quantity: 1, unitPrice: 0 }],
    }));
  };

  const removeInvItem = (idx) => {
    setInvoiceModal((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== idx),
    }));
  };

  const calcSubtotal = (inv) =>
    inv.items.reduce((sum, item) => sum + Number(item.quantity || 0) * Number(item.unitPrice || 0), 0);

  const calcGrandTotal = (inv) =>
    Math.max(
      0,
      calcSubtotal(inv) - Number(inv.discountAmount || 0) - Number(inv.exchangeDeduction || 0) + Number(inv.deliveryCharge || 0)
    );

  const handlePrintCleanInvoice = () => {
    if (!invoiceModal) return;
    const inv = invoiceModal;
    const subtotal = calcSubtotal(inv);
    const grandTotal = calcGrandTotal(inv);

    const rowsHtml = inv.items
      .map(
        (it, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td><strong>${it.name}</strong>${it.sku ? `<br><small>SKU: ${it.sku}</small>` : ''}${it.serialNumber ? `<br><small>S/N: ${it.serialNumber}</small>` : ''}</td>
          <td style="text-align:center;">${it.quantity}</td>
          <td style="text-align:right;">₹${Number(it.unitPrice).toLocaleString('en-IN')}</td>
          <td style="text-align:right;">₹${(Number(it.quantity) * Number(it.unitPrice)).toLocaleString('en-IN')}</td>
        </tr>`
      )
      .join('');

    const win = window.open('', '_blank', 'width=900,height=700');
    if (!win) return;
    win.document.write(`<!doctype html>
<html>
<head>
  <title>Invoice ${inv.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #202938; margin: 32px; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #0B1F3A; padding-bottom: 16px; margin-bottom: 20px; }
    .brand { font-size: 22px; font-weight: 800; color: #0B1F3A; }
    .inv-title { font-size: 20px; font-weight: 700; color: #0B1F3A; text-align: right; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 13px; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
    th { background: #0B1F3A; color: #fff; padding: 10px; text-align: left; }
    td { border-bottom: 1px solid #e2e8f0; padding: 10px; vertical-align: top; }
    .totals { width: 320px; margin-left: auto; font-size: 13px; }
    .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
    .grand { font-size: 16px; font-weight: 800; color: #0B1F3A; border-top: 2px solid #0B1F3A; padding-top: 8px !important; margin-top: 6px; }
    .notes { margin-top: 28px; font-size: 12px; color: #5a6577; border-top: 1px solid #e2e8f0; padding-top: 12px; }
    @media print { body { margin: 12px; } }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">${inv.businessName}</div>
      <div style="font-size:12px;color:#5a6577;">${inv.businessAddress}</div>
      ${inv.businessPhone ? `<div style="font-size:12px;">Phone: ${inv.businessPhone}</div>` : ''}
      ${inv.businessEmail ? `<div style="font-size:12px;">Email: ${inv.businessEmail}</div>` : ''}
      ${inv.businessGstin ? `<div style="font-size:12px;">GSTIN: ${inv.businessGstin}</div>` : ''}
    </div>
    <div class="inv-title">
      TAX INVOICE
      <div style="font-size:13px;font-weight:400;margin-top:4px;">Invoice #: <strong>${inv.invoiceNumber}</strong></div>
      <div style="font-size:13px;font-weight:400;">Date: ${inv.invoiceDate}</div>
      <div style="font-size:13px;font-weight:400;">Order Ref: ${inv.orderNumber}</div>
    </div>
  </div>

  <div class="meta">
    <div>
      <strong>Billed To:</strong><br>
      ${inv.customerName}<br>
      Phone: ${inv.customerPhone}<br>
      ${inv.customerAddress}
      ${inv.customerGstin ? `<br>GSTIN: ${inv.customerGstin}` : ''}
    </div>
    <div style="text-align:right;">
      <strong>Payment Details:</strong><br>
      Method: ${inv.paymentMethod}<br>
      Status: ${inv.paymentStatus}
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th style="width:40px;">#</th>
        <th>Item Description</th>
        <th style="width:70px;text-align:center;">Qty</th>
        <th style="width:110px;text-align:right;">Unit Price</th>
        <th style="width:120px;text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>

  <div class="totals">
    <div><span>Subtotal</span><span>₹${subtotal.toLocaleString('en-IN')}</span></div>
    ${Number(inv.discountAmount) > 0 ? `<div><span>Discount</span><span>-₹${Number(inv.discountAmount).toLocaleString('en-IN')}</span></div>` : ''}
    ${Number(inv.exchangeDeduction) > 0 ? `<div><span>Old Battery Exchange</span><span>-₹${Number(inv.exchangeDeduction).toLocaleString('en-IN')}</span></div>` : ''}
    ${Number(inv.deliveryCharge) > 0 ? `<div><span>Delivery / Installation</span><span>₹${Number(inv.deliveryCharge).toLocaleString('en-IN')}</span></div>` : ''}
    <div class="grand"><span>Grand Total</span><span>₹${grandTotal.toLocaleString('en-IN')}</span></div>
  </div>

  <div class="notes">
    <strong>Terms &amp; Warranty Notes:</strong><br>${inv.notes}
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>`);
    win.document.close();
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Order Management</h2>
        <select
          className="form-select form-select-sm w-auto"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="row g-4">
        <div className={selectedOrder ? 'col-lg-7' : 'col-12'}>
          <div className="admin-card p-3">
            {orders.length === 0 ? (
              <div className="text-center py-5 text-muted">No orders found.</div>
            ) : (
              <div className="table-responsive">
                <table className="table table-hover align-middle small mb-0">
                  <thead>
                    <tr>
                      <th>Order #</th>
                      <th>Customer</th>
                      <th>Amount</th>
                      <th>Payment</th>
                      <th>Status</th>
                      <th className="text-end">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="fw-bold">{o.orderNumber}</td>
                        <td>{o.customerName}<br /><span className="text-muted">{o.customerPhone}</span></td>
                        <td>₹{Number(o.totalAmount).toLocaleString('en-IN')}</td>
                        <td>{o.paymentMethod}<br /><span className="badge bg-light text-dark border">{o.paymentStatus}</span></td>
                        <td><span className="badge bg-bw-navy">{o.orderStatus}</span></td>
                        <td className="text-end">
                          <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => handleSelectOrder(o)}>
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {selectedOrder && (
          <div className="col-lg-5" ref={detailRef}>
            <div className="admin-card p-3 p-md-4">
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                <h5 className="mb-0">{selectedOrder.orderNumber}</h5>
                <div className="d-flex align-items-center gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-bw-accent d-flex align-items-center gap-1"
                    onClick={() => openInvoiceEditor(selectedOrder)}
                  >
                    <Printer size={15} /> Edit &amp; Print Invoice
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary p-1 d-inline-flex"
                    aria-label="Close order details"
                    onClick={() => setSelectedOrder(null)}
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>
              <div className="small mb-3">
                <div><strong>Customer:</strong> {selectedOrder.customerName} ({selectedOrder.customerPhone})</div>
                <div><strong>Address:</strong> {selectedOrder.deliveryAddress}, {selectedOrder.puneArea} - {selectedOrder.pincode}</div>
                <div><strong>Delivery:</strong> {selectedOrder.deliveryOption}</div>
              </div>

              <h6 className="small fw-bold">Items</h6>
              <ul className="list-group list-group-flush small mb-3">
                {selectedOrder.items?.map((item) => (
                  <li key={item.id} className="list-group-item bg-transparent px-0 d-flex justify-content-between">
                    <span>{item.productName} &times; {item.quantity}</span>
                    <span>₹{Number(item.lineTotal).toLocaleString('en-IN')}</span>
                  </li>
                ))}
              </ul>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label small fw-semibold">Order Status</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedOrder.orderStatus}
                    onChange={(e) => updateOrder(selectedOrder.id, { orderStatus: e.target.value })}
                  >
                    {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div className="col-6">
                  <label className="form-label small fw-semibold">Payment Status</label>
                  <select
                    className="form-select form-select-sm"
                    value={selectedOrder.paymentStatus}
                    onChange={(e) => updateOrder(selectedOrder.id, { paymentStatus: e.target.value })}
                  >
                    <option value="PENDING">PENDING</option>
                    <option value="PAID">PAID</option>
                    <option value="FAILED">FAILED</option>
                    <option value="REFUNDED">REFUNDED</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editable Invoice Modal */}
      {invoiceModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-2 p-sm-3"
          style={{ backgroundColor: 'rgba(11, 31, 58, 0.65)', zIndex: 1080 }}
        >
          <div className="admin-card p-3 p-md-4 w-100 shadow-lg" style={{ maxWidth: '860px', maxHeight: '92vh', overflowY: 'auto' }}>
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <h5 className="mb-0">Edit &amp; Print Invoice ({invoiceModal.invoiceNumber})</h5>
              <button type="button" className="btn btn-sm btn-light" onClick={() => setInvoiceModal(null)}>
                <X size={16} />
              </button>
            </div>

            <div className="row g-3 mb-3 small">
              <div className="col-md-6">
                <label className="form-label fw-semibold">Business Name</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.businessName} onChange={(e) => setInvoiceModal({ ...invoiceModal, businessName: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Invoice #</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.invoiceNumber} onChange={(e) => setInvoiceModal({ ...invoiceModal, invoiceNumber: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Invoice Date</label>
                <input type="date" className="form-control form-control-sm" value={invoiceModal.invoiceDate} onChange={(e) => setInvoiceModal({ ...invoiceModal, invoiceDate: e.target.value })} />
              </div>

              <div className="col-md-6">
                <label className="form-label fw-semibold">Business Address</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.businessAddress} onChange={(e) => setInvoiceModal({ ...invoiceModal, businessAddress: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Business Phone</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.businessPhone} onChange={(e) => setInvoiceModal({ ...invoiceModal, businessPhone: e.target.value })} />
              </div>
              <div className="col-md-3">
                <label className="form-label fw-semibold">Seller GSTIN</label>
                <input type="text" className="form-control form-control-sm" placeholder="Optional" value={invoiceModal.businessGstin} onChange={(e) => setInvoiceModal({ ...invoiceModal, businessGstin: e.target.value })} />
              </div>

              <div className="col-md-4">
                <label className="form-label fw-semibold">Customer Name</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.customerName} onChange={(e) => setInvoiceModal({ ...invoiceModal, customerName: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Customer Phone</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.customerPhone} onChange={(e) => setInvoiceModal({ ...invoiceModal, customerPhone: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Customer GSTIN</label>
                <input type="text" className="form-control form-control-sm" placeholder="Optional" value={invoiceModal.customerGstin} onChange={(e) => setInvoiceModal({ ...invoiceModal, customerGstin: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Billing / Delivery Address</label>
                <input type="text" className="form-control form-control-sm" value={invoiceModal.customerAddress} onChange={(e) => setInvoiceModal({ ...invoiceModal, customerAddress: e.target.value })} />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center mb-2">
              <h6 className="small fw-bold mb-0">Invoice Line Items</h6>
              <button type="button" onClick={addInvItem} className="btn btn-sm btn-outline-primary d-flex align-items-center gap-1">
                <Plus size={14} /> Add Item / Fee
              </button>
            </div>
            <div className="table-responsive mb-3">
              <table className="table table-sm small align-middle mb-0">
                <thead>
                  <tr>
                    <th>Item Description</th>
                    <th>Serial #</th>
                    <th style={{ width: '75px' }}>Qty</th>
                    <th style={{ width: '110px' }}>Unit Price (₹)</th>
                    <th style={{ width: '100px' }}>Total</th>
                    <th style={{ width: '40px' }} />
                  </tr>
                </thead>
                <tbody>
                  {invoiceModal.items.map((item, idx) => (
                    <tr key={idx}>
                      <td>
                        <input type="text" className="form-control form-control-sm" style={{ minWidth: '160px' }} value={item.name} onChange={(e) => updateInvItem(idx, 'name', e.target.value)} />
                      </td>
                      <td>
                        <input type="text" className="form-control form-control-sm" style={{ minWidth: '100px' }} placeholder="Battery S/N" value={item.serialNumber} onChange={(e) => updateInvItem(idx, 'serialNumber', e.target.value)} />
                      </td>
                      <td>
                        <input type="number" min="1" className="form-control form-control-sm" style={{ minWidth: '65px' }} value={item.quantity} onChange={(e) => updateInvItem(idx, 'quantity', e.target.value)} />
                      </td>
                      <td>
                        <input type="number" min="0" className="form-control form-control-sm" style={{ minWidth: '95px' }} value={item.unitPrice} onChange={(e) => updateInvItem(idx, 'unitPrice', e.target.value)} />
                      </td>
                      <td className="fw-bold">₹{(Number(item.quantity) * Number(item.unitPrice)).toLocaleString('en-IN')}</td>
                      <td>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => removeInvItem(idx)}>
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="row g-3 small mb-3">
              <div className="col-md-4">
                <label className="form-label fw-semibold">Discount (₹)</label>
                <input type="number" min="0" className="form-control form-control-sm" value={invoiceModal.discountAmount} onChange={(e) => setInvoiceModal({ ...invoiceModal, discountAmount: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Old Battery Exchange Deduction (₹)</label>
                <input type="number" min="0" className="form-control form-control-sm" value={invoiceModal.exchangeDeduction} onChange={(e) => setInvoiceModal({ ...invoiceModal, exchangeDeduction: e.target.value })} />
              </div>
              <div className="col-md-4">
                <label className="form-label fw-semibold">Delivery / Installation Fee (₹)</label>
                <input type="number" min="0" className="form-control form-control-sm" value={invoiceModal.deliveryCharge} onChange={(e) => setInvoiceModal({ ...invoiceModal, deliveryCharge: e.target.value })} />
              </div>
              <div className="col-12">
                <label className="form-label fw-semibold">Warranty &amp; Invoice Notes</label>
                <textarea rows="2" className="form-control form-control-sm" value={invoiceModal.notes} onChange={(e) => setInvoiceModal({ ...invoiceModal, notes: e.target.value })} />
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pt-3 border-top">
              <div className="fs-5 fw-bold text-bw-navy">
                Grand Total: ₹{calcGrandTotal(invoiceModal).toLocaleString('en-IN')}
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setInvoiceModal(null)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-sm btn-bw-primary d-flex align-items-center gap-1 px-4" onClick={handlePrintCleanInvoice}>
                  <Printer size={15} /> Print Clean Invoice
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
