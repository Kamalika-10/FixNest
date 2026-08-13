import { useState } from 'react';

const ReviewModal = ({ booking, onClose, onSubmit }) => {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    await onSubmit({ bookingId: booking._id, rating, comment });
    setSubmitting(false);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Review {booking.provider?.name}</h3>
        <form onSubmit={handleSubmit}>
          <label>Rating</label>
          <div className="star-input">
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={n <= rating ? 'star filled' : 'star'} onClick={() => setRating(n)}>
                ★
              </span>
            ))}
          </div>

          <label htmlFor="comment">Comment</label>
          <textarea
            id="comment"
            rows={4}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was the service?"
          />

          <div className="modal-actions">
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ReviewModal;
