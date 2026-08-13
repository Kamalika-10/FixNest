import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

const CATEGORIES = ['Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Other'];

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState('customer');
  const [form, setForm] = useState({
    name: '', email: '', password: '', phone: '',
    category: '', bio: '', experienceYears: '', hourlyRate: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (role === 'provider' && !form.category) {
      setError('Please select your service category');
      return;
    }

    setSubmitting(true);
    const payload = { ...form, role };
    if (role !== 'provider') {
      delete payload.category;
      delete payload.bio;
      delete payload.experienceYears;
      delete payload.hourlyRate;
    }
    const result = await register(payload);
    setSubmitting(false);

    if (result.success) {
      navigate(role === 'provider' ? '/provider/dashboard' : '/customer/dashboard', { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-page container">
      <div className="auth-card auth-card-wide">
        <h2>Create your account</h2>
        <p className="auth-subtitle">Join FixNest as a customer or service provider.</p>
        <Alert message={error} />

        <div className="role-toggle">
          <button type="button" className={role === 'customer' ? 'active' : ''} onClick={() => setRole('customer')}>
            I need a service
          </button>
          <button type="button" className={role === 'provider' ? 'active' : ''} onClick={() => setRole('provider')}>
            I'm a service provider
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-row">
            <div>
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" required value={form.name} onChange={handleChange} />
            </div>
            <div>
              <label htmlFor="phone">Phone</label>
              <input id="phone" name="phone" value={form.phone} onChange={handleChange} />
            </div>
          </div>

          <label htmlFor="email">Email</label>
          <input id="email" type="email" name="email" required value={form.email} onChange={handleChange} />

          <label htmlFor="password">Password</label>
          <input id="password" type="password" name="password" required value={form.password} onChange={handleChange} placeholder="At least 6 characters" />

          {role === 'provider' && (
            <>
              <label htmlFor="category">Service Category</label>
              <select id="category" name="category" required value={form.category} onChange={handleChange}>
                <option value="">Select a category</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <div className="form-row">
                <div>
                  <label htmlFor="experienceYears">Years of Experience</label>
                  <input id="experienceYears" type="number" min="0" name="experienceYears" value={form.experienceYears} onChange={handleChange} />
                </div>
                <div>
                  <label htmlFor="hourlyRate">Hourly Rate ($)</label>
                  <input id="hourlyRate" type="number" min="0" name="hourlyRate" value={form.hourlyRate} onChange={handleChange} />
                </div>
              </div>

              <label htmlFor="bio">Short Bio</label>
              <textarea id="bio" name="bio" rows={3} value={form.bio} onChange={handleChange} placeholder="Tell customers about your experience..." />
            </>
          )}

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? 'Creating account...' : 'Create Account'}
          </button>
        </form>
        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
