import { useEffect, useState } from 'react';
import api from '../services/api';

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState([]);

  const loadEnquiries = async () => {
    const res = await api.get('/admin/enquiries?size=30');
    setEnquiries(res.data?.content || []);
  };

  useEffect(() => {
    loadEnquiries();
  }, []);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/enquiries/${id}`, { status });
    loadEnquiries();
  };

  return (
    <div>
      <h2 className="h4 mb-4">Customer Enquiries</h2>
      <div className="admin-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle small mb-0">
            <thead>
              <tr><th>Ref #</th><th>Customer</th><th>Type</th><th>Message</th><th>Status</th></tr>
            </thead>
            <tbody>
              {enquiries.map((e) => (
                <tr key={e.id}>
                  <td className="fw-bold">{e.enquiryNumber}</td>
                  <td>{e.customerName}<br /><span className="text-muted">{e.customerPhone}</span></td>
                  <td><span className="badge bg-light text-dark border">{e.enquiryType}</span></td>
                  <td style={{ maxWidth: '300px' }}>{e.message}</td>
                  <td>
                    <select className="form-select form-select-sm" value={e.status} onChange={(ev) => updateStatus(e.id, ev.target.value)}>
                      <option value="NEW">NEW</option>
                      <option value="IN_PROGRESS">IN_PROGRESS</option>
                      <option value="RESOLVED">RESOLVED</option>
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
