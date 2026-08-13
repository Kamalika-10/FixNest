import { useEffect, useState } from 'react';
import { getMyBookings, updateBookingStatus, createReview } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import BookingCard from '../../components/BookingCard';
import ReviewModal from '../../components/ReviewModal';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';

const FILTERS = ['All', 'Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled', 'Rejected'];

const CustomerDashboard = () => {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [reviewTarget, setReviewTarget] = useState(null);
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
      setSuccess(`Booking ${status.toLowerCase()}.`);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update booking.');
    }
  };

  const handleReviewSubmit = async (payload) => {
    try {
      await createReview(payload);
      setSuccess('Thanks for your review!');
      setReviewTarget(null);
      loadBookings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit review.');
    }
  };

  return (
    <div className="container section">
      <h1>Welcome back, {user.name.split(' ')[0]}</h1>
      <p className="dashboard-subtitle">Track and manage your service bookings.</p>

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
        <p className="empty-state">No bookings found. <a href="/providers">Find a provider</a> to get started.</p>
      ) : (
        <div className="grid grid-2">
          {bookings.map((b) => (
            <BookingCard
              key={b._id}
              booking={b}
              role="customer"
              onStatusChange={handleStatusChange}
              onReview={setReviewTarget}
            />
          ))}
        </div>
      )}

      {reviewTarget && (
        <ReviewModal booking={reviewTarget} onClose={() => setReviewTarget(null)} onSubmit={handleReviewSubmit} />
      )}
    </div>
  );
};

export default CustomerDashboard;
