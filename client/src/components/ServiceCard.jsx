import { Link } from 'react-router-dom';

const ServiceCard = ({ service }) => (
  <Link to={`/providers?category=${encodeURIComponent(service.category)}`} className="card service-card">
    <div className="service-icon">{service.icon || '🔧'}</div>
    <h3>{service.name}</h3>
    <p className="service-category">{service.category}</p>
    <p className="service-desc">{service.description}</p>
    <p className="service-price">From ${service.basePrice}</p>
  </Link>
);

export default ServiceCard;
