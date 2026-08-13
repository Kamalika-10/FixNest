import { useEffect, useState } from 'react';
import { getAllUsers, updateUserStatus, deleteUser } from '../../api/endpoints';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import AdminNav from '../../components/AdminNav';

const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = () => {
    setLoading(true);
    const params = {};
    if (role) params.role = role;
    if (search) params.search = search;
    getAllUsers(params)
      .then(({ data }) => setUsers(data.data))
      .catch(() => setError('Failed to load users.'))
      .finally(() => setLoading(false));
  };

  useEffect(loadUsers, [role, search]);

  const toggleActive = async (user) => {
    try {
      await updateUserStatus(user._id, { isActive: !user.isActive });
      loadUsers();
    } catch {
      setError('Failed to update user.');
    }
  };

  const toggleVerified = async (user) => {
    try {
      await updateUserStatus(user._id, { isVerified: !user.isVerified });
      loadUsers();
    } catch {
      setError('Failed to update user.');
    }
  };

  const handleDelete = async (user) => {
    if (!window.confirm(`Delete ${user.name}? This cannot be undone.`)) return;
    try {
      await deleteUser(user._id);
      loadUsers();
    } catch {
      setError('Failed to delete user.');
    }
  };

  return (
    <div className="container section">
      <AdminNav />
      <h1>Manage Users</h1>
      <Alert message={error} />

      <div className="filter-bar">
        <input placeholder="Search by name/email..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="provider">Provider</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {loading ? (
        <Loader />
      ) : (
        <table className="admin-table">
          <thead>
            <tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Verified</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.role}</td>
                <td>{u.isActive ? 'Active' : 'Deactivated'}</td>
                <td>{u.role === 'provider' ? (u.isVerified ? 'Yes' : 'No') : '—'}</td>
                <td className="admin-actions">
                  <button className="btn btn-outline btn-sm" onClick={() => toggleActive(u)}>
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  {u.role === 'provider' && (
                    <button className="btn btn-outline btn-sm" onClick={() => toggleVerified(u)}>
                      {u.isVerified ? 'Unverify' : 'Verify'}
                    </button>
                  )}
                  <button className="btn btn-outline btn-sm btn-danger" onClick={() => handleDelete(u)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default AdminUsers;
