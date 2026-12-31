import { useEffect, useState } from 'react';
import api from '../services/api';

const BOOKING_STATUSES = ['NEW', 'CONFIRMED', 'ASSIGNED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [assignModal, setAssignModal] = useState(null);
  const [techName, setTechName] = useState('');
  const [techPhone, setTechPhone] = useState('');

  const loadBookings = async () => {
    const url = filterStatus ? `/admin/bookings?status=${filterStatus}&size=30` : '/admin/bookings?size=30';
    const res = await api.get(url);
    setBookings(res.data?.content || []);
  };

  useEffect(() => {
    loadBookings();
  }, [filterStatus]);

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/bookings/${id}`, { status });
    loadBookings();
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    await api.post(`/admin/bookings/${assignModal.id}/assign`, { technicianName: techName, technicianPhone: techPhone });
    setAssignModal(null);
    setTechName('');
    setTechPhone('');
    loadBookings();
  };

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h2 className="h4 mb-0">Service Booking Management</h2>
        <select className="form-select form-select-sm w-auto" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {assignModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ backgroundColor: 'rgba(11, 31, 58, 0.65)', zIndex: 1080 }}
          onClick={() => setAssignModal(null)}
        >
          <div className="admin-card p-3 p-md-4 w-100 shadow-lg" style={{ maxWidth: '480px' }} onClick={(e) => e.stopPropagation()}>
            <h6 className="mb-3">Assign Technician to {assignModal.bookingNumber}</h6>
            <form onSubmit={handleAssign} className="row g-2 align-items-end">
              <div className="col-12">
                <input type="text" className="form-control form-control-sm" placeholder="Technician Name" required value={techName} onChange={(e) => setTechName(e.target.value)} />
              </div>
              <div className="col-12">
                <input type="tel" className="form-control form-control-sm" placeholder="Technician Phone" required value={techPhone} onChange={(e) => setTechPhone(e.target.value)} />
              </div>
              <div className="col-12 d-flex justify-content-end gap-2 mt-3">
                <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setAssignModal(null)}>Cancel</button>
                <button type="submit" className="btn btn-sm btn-bw-primary">Assign</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="admin-card p-3">
        <div className="table-responsive">
          <table className="table table-hover align-middle small mb-0">
            <thead>
              <tr>
                <th>Booking #</th>
                <th>Customer</th>
                <th>Service</th>
                <th>Schedule</th>
                <th>Area</th>
                <th>Status</th>
                <th className="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td className="fw-bold">{b.bookingNumber}</td>
                  <td>{b.customerName}<br /><span className="text-muted">{b.customerPhone}</span></td>
                  <td>{b.serviceName}<br /><span className="text-muted">{b.visitType}</span></td>
                  <td>{b.preferredDate}<br /><span className="text-muted">{b.preferredTime}</span></td>
                  <td>{b.area} - {b.pincode}</td>
                  <td>
                    <select className="form-select form-select-sm" value={b.status} onChange={(e) => updateStatus(b.id, e.target.value)}>
                      {BOOKING_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                  <td className="text-end">
                    <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => setAssignModal(b)}>
                      Assign Tech
                    </button>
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
