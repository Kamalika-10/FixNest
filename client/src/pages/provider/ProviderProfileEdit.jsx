import { useState } from 'react';
import { updateProfile } from '../../api/endpoints';
import { useAuth } from '../../context/AuthContext';
import Alert from '../../components/Alert';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const ProviderProfileEdit = () => {
  const { user, updateUserInContext } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '',
    phone: user.phone || '',
    bio: user.bio || '',
    experienceYears: user.experienceYears || 0,
    hourlyRate: user.hourlyRate || 0,
    skills: (user.skills || []).join(', '),
  });
  const [availability, setAvailability] = useState(user.availability?.length ? user.availability : []);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const addSlot = () => setAvailability([...availability, { day: 'Monday', startTime: '09:00', endTime: '17:00' }]);
  const updateSlot = (i, field, value) => {
    const next = [...availability];
    next[i][field] = value;
    setAvailability(next);
  };
  const removeSlot = (i) => setAvailability(availability.filter((_, idx) => idx !== i));

  const skillsPreview = form.skills.split(',').map((s) => s.trim()).filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      const { data } = await updateProfile({
        ...form,
        skills: skillsPreview,
        availability,
      });
      updateUserInContext(data.data);
      setSuccess('Profile updated successfully.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container section profile-edit-page">
      <div className="profile-edit-heading">
        <h1>Edit Profile</h1>
        <p>Keep your details current so customers know who they're booking.</p>
      </div>

      <Alert message={error} />
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit}>
        {/* ---- Personal Info ---- */}
        <section className="card form-section">
          <div className="form-section-head">
            <span className="form-section-tag">01</span>
            <div>
              <h2>Personal Info</h2>
              <p className="form-section-hint">Your name and contact number, shown to customers on booking confirmations.</p>
            </div>
          </div>
          <div className="form-row">
            <div>
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Alex Rivera" />
            </div>
            <div>
              <label htmlFor="phone">Phone Number</label>
              <input id="phone" name="phone" value={form.phone} onChange={handleChange} placeholder="e.g. (555) 123-4567" />
            </div>
          </div>
        </section>

        {/* ---- Professional Details ---- */}
        <section className="card form-section">
          <div className="form-section-head">
            <span className="form-section-tag">02</span>
            <div>
              <h2>Professional Details</h2>
              <p className="form-section-hint">This is what customers see on your public profile.</p>
            </div>
          </div>

          <label htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            name="bio"
            rows={4}
            value={form.bio}
            onChange={handleChange}
            placeholder="Tell customers about your experience, specialties, and what makes your work stand out..."
          />
          <span className="char-count">{form.bio.length}/800</span>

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

          <label htmlFor="skills">Skills</label>
          <input
            id="skills"
            name="skills"
            value={form.skills}
            onChange={handleChange}
            placeholder="e.g. rewiring, panel upgrades, smart home installs"
          />
          <span className="form-field-hint">Separate each skill with a comma.</span>

          {skillsPreview.length > 0 && (
            <div className="skills-list" style={{ marginTop: '0.6rem' }}>
              {skillsPreview.map((s, i) => (
                <span key={i} className="skill-tag">{s}</span>
              ))}
            </div>
          )}
        </section>

        {/* ---- Availability ---- */}
        <section className="card form-section">
          <div className="form-section-head">
            <span className="form-section-tag">03</span>
            <div>
              <h2>Availability</h2>
              <p className="form-section-hint">Add the days and time windows you're open for bookings.</p>
            </div>
          </div>

          {availability.length === 0 && (
            <p className="empty-state" style={{ padding: '1.5rem 0' }}>No availability slots added yet.</p>
          )}

          <div className="availability-list">
            {availability.map((slot, i) => (
              <div className="availability-slot" key={i}>
                <select value={slot.day} onChange={(e) => updateSlot(i, 'day', e.target.value)}>
                  {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <div className="availability-time">
                  <input type="time" value={slot.startTime} onChange={(e) => updateSlot(i, 'startTime', e.target.value)} />
                  <span className="availability-sep">to</span>
                  <input type="time" value={slot.endTime} onChange={(e) => updateSlot(i, 'endTime', e.target.value)} />
                </div>
                <button type="button" className="btn btn-outline btn-sm btn-danger" onClick={() => removeSlot(i)}>
                  Remove
                </button>
              </div>
            ))}
          </div>

          <button type="button" className="btn btn-outline btn-sm" onClick={addSlot} style={{ marginTop: '0.75rem' }}>
            + Add Availability Slot
          </button>
        </section>

        <div className="profile-edit-actions">
          <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProviderProfileEdit;