import { useEffect, useState } from 'react';
import { Database, Download, Trash2, HardDrive } from 'lucide-react';
import api, { BACKEND_ORIGIN } from '../services/api';

export default function AdminDatabasePage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cleanupOpts, setCleanupOpts] = useState({
    clearAuditLogs: true,
    clearNotifications: true,
    clearAdminNotifications: true,
    clearAbandonedCarts: false,
  });
  const [cleanupMsg, setCleanupMsg] = useState('');
  const [downloading, setDownloading] = useState(false);

  const loadStats = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/database/stats');
      setStats(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStats();
  }, []);

  const handleDownloadSql = async () => {
    setDownloading(true);
    try {
      const token = localStorage.getItem('bw_token');
      const res = await fetch(`${BACKEND_ORIGIN}/api/admin/database/backup/sql`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = window.URL.createObjectURL(blob);
      a.download = `batterywala-backup-${new Date().toISOString().split('T')[0]}.sql`;
      a.click();
    } finally {
      setDownloading(false);
    }
  };

  const handleCleanup = async (e) => {
    e.preventDefault();
    if (!window.confirm('Free selected temporary/log records from the database? Orders, products, customers, and bookings are never deleted.')) {
      return;
    }
    const res = await api.post('/admin/database/cleanup', cleanupOpts);
    setCleanupMsg(`Freed ${res.data.totalRowsFreed} rows from the database.`);
    await loadStats();
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0 d-flex align-items-center gap-2">
          <Database size={22} /> Database Backup &amp; Storage
        </h2>
        <button
          type="button"
          onClick={handleDownloadSql}
          disabled={downloading}
          className="btn btn-sm btn-bw-primary d-flex align-items-center gap-1"
        >
          <Download size={15} /> {downloading ? 'Generating Backup...' : 'Download Full SQL Backup'}
        </button>
      </div>

      {cleanupMsg && <div className="alert alert-success py-2 small">{cleanupMsg}</div>}

      {loading ? (
        <div className="text-center py-5 text-muted">Loading database storage metrics...</div>
      ) : stats ? (
        <div className="row g-4">
          <div className="col-lg-5">
            <div className="admin-card p-3 p-md-4 mb-4">
              <div className="d-flex align-items-center gap-2 mb-2 text-muted small fw-semibold">
                <HardDrive size={16} /> TOTAL DATABASE STORAGE
              </div>
              <div className="h2 fw-bold mb-1">
                {(Number(stats.totalSizeKb || 0) / 1024).toFixed(2)} MB
              </div>
              <div className="small text-muted">
                Across {stats.tableCount} tables ({stats.totalSizeKb} KB)
              </div>
            </div>

            <div className="admin-card p-3 p-md-4">
              <h5 className="mb-2 d-flex align-items-center gap-2">
                <Trash2 size={18} className="text-danger" /> Free Up Database Storage
              </h5>
              <p className="small text-muted mb-3">
                Safely purge non-essential logs and abandoned carts without touching products, orders, bookings, or customer accounts.
              </p>
              <form onSubmit={handleCleanup} className="d-flex flex-column gap-2">
                <label className="form-check small">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={cleanupOpts.clearAuditLogs}
                    onChange={(e) => setCleanupOpts({ ...cleanupOpts, clearAuditLogs: e.target.checked })}
                  />
                  <span>Purge Audit Logs ({stats.cleanableCounts?.auditLogs || 0} rows)</span>
                </label>
                <label className="form-check small">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={cleanupOpts.clearNotifications}
                    onChange={(e) => setCleanupOpts({ ...cleanupOpts, clearNotifications: e.target.checked })}
                  />
                  <span>Purge Email/WhatsApp Logs ({stats.cleanableCounts?.notifications || 0} rows)</span>
                </label>
                <label className="form-check small">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={cleanupOpts.clearAdminNotifications}
                    onChange={(e) => setCleanupOpts({ ...cleanupOpts, clearAdminNotifications: e.target.checked })}
                  />
                  <span>Purge Read Admin Bell Alerts ({stats.cleanableCounts?.adminNotifications || 0} total)</span>
                </label>
                <label className="form-check small">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    checked={cleanupOpts.clearAbandonedCarts}
                    onChange={(e) => setCleanupOpts({ ...cleanupOpts, clearAbandonedCarts: e.target.checked })}
                  />
                  <span>Purge Abandoned Shopping Carts ({stats.cleanableCounts?.carts || 0} carts)</span>
                </label>
                <button type="submit" className="btn btn-sm btn-outline-danger mt-2">
                  Free Selected Storage Now
                </button>
              </form>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="admin-card p-3">
              <h6 className="mb-3">Table Storage Breakdown</h6>
              <div className="table-responsive" style={{ maxHeight: '460px', overflowY: 'auto' }}>
                <table className="table table-sm table-hover small mb-0">
                  <thead>
                    <tr>
                      <th>Table Name</th>
                      <th className="text-end">Approx. Rows</th>
                      <th className="text-end">Size (KB)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.tables?.map((t) => (
                      <tr key={t.tableName}>
                        <td className="fw-semibold">{t.tableName}</td>
                        <td className="text-end">{t.rowCount}</td>
                        <td className="text-end">{t.sizeKb} KB</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
