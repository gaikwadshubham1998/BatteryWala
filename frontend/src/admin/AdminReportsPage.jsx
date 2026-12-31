import { useState } from 'react';
import { Download } from 'lucide-react';
import { BACKEND_ORIGIN } from '../services/api';

export default function AdminReportsPage() {
  const [from, setFrom] = useState(new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]);
  const [to, setTo] = useState(new Date().toISOString().split('T')[0]);

  const downloadReport = async (format) => {
    const token = localStorage.getItem('bw_token');
    const url = `${BACKEND_ORIGIN}/api/admin/reports/sales/${format}?from=${from}&to=${to}`;
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
    const blob = await res.blob();
    const link = document.createElement('a');
    link.href = window.URL.createObjectURL(blob);
    link.download = `sales-report-${from}-to-${to}.${format}`;
    link.click();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Business Reports &amp; Exports</h2>
      <div className="admin-card p-3 p-md-4" style={{ maxWidth: '640px' }}>
        <h6 className="mb-3">Sales Report by Date Range</h6>
        <div className="row g-3 mb-4">
          <div className="col-md-6">
            <label className="form-label small fw-semibold">From Date</label>
            <input type="date" className="form-control form-control-sm" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div className="col-md-6">
            <label className="form-label small fw-semibold">To Date</label>
            <input type="date" className="form-control form-control-sm" value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <button type="button" onClick={() => downloadReport('csv')} className="btn btn-sm btn-bw-primary d-flex align-items-center gap-1">
            <Download size={15} /> Export CSV
          </button>
          <button type="button" onClick={() => downloadReport('pdf')} className="btn btn-sm btn-bw-accent d-flex align-items-center gap-1">
            <Download size={15} /> Export PDF
          </button>
        </div>
      </div>
    </div>
  );
}
