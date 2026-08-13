import { useEffect, useState } from 'react';
import { getServices, createService, updateService, deleteService } from '../../api/endpoints';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import AdminNav from '../../components/AdminNav';

const CATEGORIES = ['Electrician', 'Plumber', 'Carpenter', 'AC Technician', 'Cleaner', 'Painter', 'Other'];
const EMPTY_FORM = { name: '', category: 'Electrician', description: '', basePrice: '', icon: '' };

const AdminServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const loadServices = () => {
    setLoading(true);
    getServices()
      .then(({ data }) => setServices(data.data))
      .catch(() => setError('Failed to load services.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadServices, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      if (editingId) {
        await updateService(editingId, form);
        setSuccess('Service updated.');
      } else {
        await createService(form);
        setSuccess('Service created.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      loadServices();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save service.');
    }
  };

  const startEdit = (service) => {
    setEditingId(service._id);
    setForm({ name: service.name, category: service.category, description: service.description, basePrice: service.basePrice, icon: service.icon || '' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Deactivate this service?')) return;
    try {
      await deleteService(id);
      loadServices();
    } catch {
      setError('Failed to delete service.');
    }
  };

  return (
    <div className="container section">
      <AdminNav />
      <h1>Manage Services</h1>
      <Alert message={error} />
      {success && <Alert type="success" message={success} />}

      <form onSubmit={handleSubmit} className="card profile-form">
        <h3>{editingId ? 'Edit Service' : 'Add New Service'}</h3>
        <div className="form-row">
          <div>
            <label htmlFor="name">Name</label>
            <input id="name" name="name" required value={form.name} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="category">Category</label>
            <select id="category" name="category" value={form.category} onChange={handleChange}>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" required rows={3} value={form.description} onChange={handleChange} />

        <div className="form-row">
          <div>
            <label htmlFor="basePrice">Base Price ($)</label>
            <input id="basePrice" type="number" min="0" name="basePrice" required value={form.basePrice} onChange={handleChange} />
          </div>
          <div>
            <label htmlFor="icon">Icon (emoji)</label>
            <input id="icon" name="icon" value={form.icon} onChange={handleChange} placeholder="🔧" />
          </div>
        </div>

        <div className="modal-actions">
          {editingId && (
            <button type="button" className="btn btn-outline" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
              Cancel Edit
            </button>
          )}
          <button type="submit" className="btn btn-primary">{editingId ? 'Update Service' : 'Add Service'}</button>
        </div>
      </form>

      {loading ? (
        <Loader />
      ) : (
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Category</th><th>Price</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {services.map((s) => (
              <tr key={s._id}>
                <td>{s.icon} {s.name}</td>
                <td>{s.category}</td>
                <td>${s.basePrice}</td>
                <td className="admin-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => startEdit(s)}>Edit</button>
                  <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleDelete(s._id)}>Deactivate</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminServices;
