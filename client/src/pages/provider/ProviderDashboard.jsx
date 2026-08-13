import { useEffect, useState } from 'react';
import { getMyBookings, updateBookingStatus } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import BookingCard from '../../components/BookingCard';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';

const FILTERS = ['All', 'Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'];

const ProviderDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBookings = () => {
    setLoading(true);
    const params = filter !== 'All' ? { status: filter } : {};
    getMyBookings(params)
      .then(({ data }) => setBookings(data.data))
      .catch(() => setError('Failed to load bookings.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadBookings, [filter]);

  const handleStatusChange = async (bookingId, status) => {
    try {
      await updateBookingStatus(bookingId, { status });
      setSuccess(`Booking marked as ${status}.`);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update booking.');
    }
  };

  const stats = {
    pending: bookings.filter((b) => b.status === 'Pending').length,
    active: bookings.filter((b) => ['Accepted', 'In Progress'].includes(b.status)).length,
    completed: bookings.filter((b) => b.status === 'Completed').length,
  };

  return (
    <div className="container section">
      <h1>Provider Dashboard</h1>
      <p className="dashboard-subtitle">{user.category} · ⭐ {user.avgRating?.toFixed(1) || '0.0'} ({user.numReviews || 0} reviews)</p>

      <div className="stats-row">
        <div className="stat-card"><span>{stats.pending}</span>Pending Requests</div>
        <div className="stat-card"><span>{stats.active}</span>Active Jobs</div>
        <div className="stat-card"><span>{stats.completed}</span>Completed</div>
      </div>

      <Alert message={error} />
      {success && <Alert type="success" message={success} />}

      <div className="filter-tabs">
        {FILTERS.map((f) => (
          <button key={f} className={filter === f ? 'active' : ''} onClick={() => setFilter(f)}>
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <Loader />
      ) : bookings.length === 0 ? (
        <p className="empty-state">No bookings yet.</p>
      ) : (
        <div className="grid grid-2">
          {bookings.map((b) => (
            <BookingCard key={b._id} booking={b} role="provider" onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}
    </div>
  );
};

export default ProviderDashboard;
