import StatusBadge from './StatusBadge';

const NEXT_ACTIONS = {
  provider: {
    Pending: [
      { label: 'Accept', status: 'Accepted', variant: 'btn-primary' },
      { label: 'Reject', status: 'Rejected', variant: 'btn-outline' },
    ],
    Accepted: [{ label: 'Start Job', status: 'In Progress', variant: 'btn-primary' }],
    'In Progress': [{ label: 'Mark Completed', status: 'Completed', variant: 'btn-primary' }],
  },
  customer: {
    Pending: [{ label: 'Cancel', status: 'Cancelled', variant: 'btn-outline btn-danger' }],
    Accepted: [{ label: 'Cancel', status: 'Cancelled', variant: 'btn-outline btn-danger' }],
  },
};

const BookingCard = ({ booking, role, onStatusChange, onReview }) => {
  const actions = NEXT_ACTIONS[role]?.[booking.status] || [];
  const otherParty = role === 'provider' ? booking.customer : booking.provider;

  return (
    <div className="card booking-card">
      <div className="booking-card-header">
        <h4>{booking.service?.name}</h4>
        <StatusBadge status={booking.status} />
      </div>
      <p><strong>{role === 'provider' ? 'Customer' : 'Provider'}:</strong> {otherParty?.name}</p>
      <p><strong>Date:</strong> {new Date(booking.scheduledDate).toLocaleDateString()} · {booking.timeSlot}</p>
      <p><strong>Address:</strong> {booking.address?.street}, {booking.address?.city}</p>
      <p><strong>Price:</strong> ${booking.price}</p>
      {booking.notes && <p><strong>Notes:</strong> {booking.notes}</p>}

      <div className="booking-card-actions">
        {actions.map((a) => (
          <button
            key={a.status}
            className={`btn btn-sm ${a.variant}`}
            onClick={() => onStatusChange(booking._id, a.status)}
          >
            {a.label}
          </button>
        ))}
        {role === 'customer' && booking.status === 'Completed' && !booking.isReviewed && onReview && (
          <button className="btn btn-sm btn-primary" onClick={() => onReview(booking)}>
            Leave a Review
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
