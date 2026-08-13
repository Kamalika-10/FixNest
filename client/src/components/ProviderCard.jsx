import { Link } from 'react-router-dom';
import RatingStars from './RatingStars';

const ProviderCard = ({ provider }) => (
  <div className="card provider-card">
    <div className="provider-avatar">{provider.name.charAt(0).toUpperCase()}</div>
    <div className="provider-info">
      <h3>
        {provider.name} {provider.isVerified && <span className="verified-badge" title="Verified">✔</span>}
      </h3>
      <p className="provider-category">{provider.category}</p>
      <RatingStars rating={provider.avgRating} count={provider.numReviews} />
      <p className="provider-meta">{provider.experienceYears} yrs experience · ${provider.hourlyRate}/hr</p>
      <p className="provider-bio">{provider.bio?.slice(0, 100) || 'No bio provided yet.'}{provider.bio?.length > 100 ? '…' : ''}</p>
      <Link to={`/providers/${provider._id}`} className="btn btn-primary btn-sm">View Profile</Link>
    </div>
  </div>
);

export default ProviderCard;
