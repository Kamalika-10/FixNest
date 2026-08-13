import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getProviderById, getProviderReviews, createBooking } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import RatingStars from '../components/RatingStars';
import Loader from '../components/Loader';
import Alert from '../components/Alert';

const ProviderProfile = () => {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  const [provider, setProvider] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [form, setForm] = useState({
    serviceId: '', scheduledDate: '', timeSlot: '',
    street: '', city: '', state: '', zipCode: '', notes: '',
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([getProviderById(id), getProviderReviews(id)])
      .then(([provRes, revRes]) => {
        setProvider(provRes.data.data);
        setReviews(revRes.data.data);
      })
      .catch(() => setError('Could not load provider profile.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const openBookingForm = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/providers/${id}` } });
      return;
    }
    if (user.role !== 'customer') {
      setError('Only customers can book services.');
      return;
    }
    setShowBookingForm(true);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.serviceId) {
      setError('Please select a service.');
      return;
    }

    setSubmitting(true);
    try {
      await createBooking({
        providerId: id,
        serviceId: form.serviceId,
        scheduledDate: form.scheduledDate,
        timeSlot: form.timeSlot,
        notes: form.notes,
        address: { street: form.street, city: form.city, state: form.state, zipCode: form.zipCode },
      });
      setSuccess('Booking request sent! Track it from your dashboard.');
      setShowBookingForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create booking.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader />;
  if (!provider) return <div className="container section"><Alert message={error || 'Provider not found.'} /></div>;

  return (
    <div className="container section">
      <div className="profile-header card">
        <div className="provider-avatar large">{provider.name.charAt(0).toUpperCase()}</div>
        <div>
          <h1>{provider.name} {provider.isVerified && <span className="verified-badge" title="Verified">✔</span>}</h1>
          <p className="provider-category">{provider.category}</p>
          <RatingStars rating={provider.avgRating} count={provider.numReviews} size={18} />
          <p className="provider-meta">{provider.experienceYears} yrs experience · ${provider.hourlyRate}/hr</p>
          <button className="btn btn-primary" onClick={openBookingForm}>Book Now</button>
        </div>
      </div>

      <Alert message={error} />
      {success && <Alert type="success" message={success} />}

      <div className="profile-section card">
        <h2>About</h2>
        <p>{provider.bio || 'This provider has not added a bio yet.'}</p>
        {provider.skills?.length > 0 && (
          <div className="skills-list">
            {provider.skills.map((s) => <span key={s} className="skill-tag">{s}</span>)}
          </div>
        )}
      </div>

      {showBookingForm && (
        <div className="profile-section card">
          <h2>Book {provider.name}</h2>
          <form onSubmit={handleBookingSubmit}>
            <label htmlFor="serviceId">Service</label>
            <select id="serviceId" name="serviceId" required value={form.serviceId} onChange={handleChange}>
              <option value="">Select a service</option>
              {provider.servicesOffered?.length > 0
                ? provider.servicesOffered.map((s) => (
                    <option key={s._id} value={s._id}>{s.name} (${s.basePrice})</option>
                  ))
                : <option value="" disabled>No services listed by this provider yet</option>}
            </select>

            <div className="form-row">
              <div>
                <label htmlFor="scheduledDate">Date</label>
                <input id="scheduledDate" type="date" name="scheduledDate" required value={form.scheduledDate} onChange={handleChange} min={new Date().toISOString().split('T')[0]} />
              </div>
              <div>
                <label htmlFor="timeSlot">Time Slot</label>
                <input id="timeSlot" type="text" name="timeSlot" required placeholder="e.g. 10:00 - 11:00" value={form.timeSlot} onChange={handleChange} />
              </div>
            </div>

            <div className="form-row">
              <div>
                <label htmlFor="street">Street Address</label>
                <input id="street" name="street" required value={form.street} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="city">City</label>
                <input id="city" name="city" required value={form.city} onChange={handleChange} />
              </div>
            </div>

            <div className="form-row">
              <div>
                <label htmlFor="state">State</label>
                <input id="state" name="state" value={form.state} onChange={handleChange} />
              </div>
              <div>
                <label htmlFor="zipCode">Zip Code</label>
                <input id="zipCode" name="zipCode" value={form.zipCode} onChange={handleChange} />
              </div>
            </div>

            <label htmlFor="notes">Notes (optional)</label>
            <textarea id="notes" name="notes" rows={3} value={form.notes} onChange={handleChange} />

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowBookingForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Booking...' : 'Confirm Booking'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="profile-section card">
        <h2>Reviews ({reviews.length})</h2>
        {reviews.length === 0 ? (
          <p className="empty-state">No reviews yet.</p>
        ) : (
          <div className="review-list">
            {reviews.map((r) => (
              <div key={r._id} className="review-item">
                <div className="review-item-header">
                  <strong>{r.customer?.name || 'Customer'}</strong>
                  <RatingStars rating={r.rating} />
                </div>
                <p>{r.comment}</p>
                <span className="review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ProviderProfile;