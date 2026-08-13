const RatingStars = ({ rating = 0, count, size = 16 }) => {
  const full = Math.round(rating);
  return (
    <span className="rating-stars" style={{ fontSize: size }}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= full ? 'star filled' : 'star'}>
          ★
        </span>
      ))}
      {rating > 0 && <span className="rating-value">{rating.toFixed(1)}</span>}
      {typeof count === 'number' && <span className="rating-count">({count})</span>}
    </span>
  );
};

export default RatingStars;
