import { useEffect, useState } from 'react';
import { getServices } from '../api/endpoints';
import ServiceCard from '../components/ServiceCard';
import Loader from '../components/Loader';

const CATEGORIES = ['', 'Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Other'];

const Services = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    getServices(params)
      .then(({ data }) => setServices(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="container section">
      <h1>All Services</h1>
      <div className="filter-bar">
        <input
          type="text"
          placeholder="Search services..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>{c || 'All Categories'}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : services.length === 0 ? (
        <p className="empty-state">No services found.</p>
      ) : (
        <div className="grid grid-4">
          {services.map((s) => (
            <ServiceCard key={s._id} service={s} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Services;
