import { useEffect, useState } from 'react';
import { getAllBookings } from '../../api/endpoints';
import StatusBadge from '../../components/StatusBadge';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import AdminNav from '../../components/AdminNav';

const STATUSES = ['', 'Pending', 'Accepted', 'In Progress', 'Completed', 'Rejected', 'Cancelled'];

const AdminBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = status ? { status } : {};
    getAllBookings(params)
      .then(({ data }) => setBookings(data.data))
      .catch(() => setError('Failed to load bookings.'))
      .finally(() => setLoading(false));
  }, [status]);

  return (
    <div className="container section">
      <AdminNav />
      <h1>All Bookings</h1>
      <Alert message={error} />

      <div className="filter-bar">
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUSES.map((s) => <option key={s} value={s}>{s || 'All Statuses'}</option>)}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <table className="admin-table">
          <thead>
            <tr><th>Customer</th><th>Provider</th><th>Service</th><th>Date</th><th>Status</th><th>Price</th></tr>
          </thead>
          <tbody>
            {bookings.map((b) => (
              <tr key={b._id}>
                <td>{b.customer?.name}</td>
                <td>{b.provider?.name}</td>
                <td>{b.service?.name}</td>
                <td>{new Date(b.scheduledDate).toLocaleDateString()}</td>
                <td><StatusBadge status={b.status} /></td>
                <td>${b.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminBookings;
