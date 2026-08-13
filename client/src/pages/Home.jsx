import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getServices } from '../api/endpoints';
import ServiceCard from '../components/ServiceCard';
import Loader from '../components/Loader';

const CATEGORIES = ['Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter'];

const Home = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getServices()
      .then(({ data }) => setServices(data.data.slice(0, 8)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <section className="hero">
        <div className="container hero-inner">
          <h1>Home services you can trust, booked in minutes</h1>
          <p>Verified electricians, plumbers, carpenters, AC technicians, cleaners &amp; painters — all in one place.</p>
          <div className="hero-actions">
            <Link to="/providers" className="btn btn-primary btn-lg">Find a Pro</Link>
            <Link to="/services" className="btn btn-outline btn-lg">Browse Services</Link>
          </div>
        </div>
      </section>

      <section className="container section">
        <h2>Popular Categories</h2>
        <div className="category-grid">
          {CATEGORIES.map((c) => (
            <Link key={c} to={`/providers?category=${encodeURIComponent(c)}`} className="category-pill">
              {c}
            </Link>
          ))}
        </div>
      </section>

      <section className="container section">
        <h2>Featured Services</h2>
        {loading ? (
          <Loader />
        ) : (
          <div className="grid grid-4">
            {services.map((s) => (
              <ServiceCard key={s._id} service={s} />
            ))}
          </div>
        )}
      </section>

      <section className="container section how-it-works">
        <h2>How FixNest Works</h2>
        <div className="grid grid-3">
          <div className="how-step">
            <div className="how-num">1</div>
            <h3>Search &amp; Compare</h3>
            <p>Browse verified providers by category, rating, and price.</p>
          </div>
          <div className="how-step">
            <div className="how-num">2</div>
            <h3>Book a Slot</h3>
            <p>Pick a date and time that works for you.</p>
          </div>
          <div className="how-step">
            <div className="how-num">3</div>
            <h3>Get It Done</h3>
            <p>Track your booking status and rate your experience.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
