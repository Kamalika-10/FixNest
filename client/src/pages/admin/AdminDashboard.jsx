import { useEffect, useState } from 'react';
import { getDashboardStats } from '../../api/endpoints';
import Loader from '../../components/Loader';
import Alert from '../../components/Alert';
import AdminNav from '../../components/AdminNav';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboardStats()
      .then(({ data }) => setStats(data.data))
      .catch(() => setError('Failed to load dashboard stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loader />;
  if (error) return <div className="container section"><AdminNav /><Alert message={error} /></div>;

  return (
    <div className="container section">
      <AdminNav />
      <h1>Admin Dashboard</h1>
      <p className="dashboard-subtitle">Platform-wide overview</p>

      <div className="stats-row">
        <div className="stat-card"><span>{stats.totalCustomers}</span>Customers</div>
        <div className="stat-card"><span>{stats.totalProviders}</span>Providers</div>
        <div className="stat-card"><span>{stats.totalServices}</span>Active Services</div>
        <div className="stat-card"><span>{stats.totalBookings}</span>Total Bookings</div>
        <div className="stat-card"><span>{stats.totalReviews}</span>Reviews</div>
        <div className="stat-card"><span>{stats.avgPlatformRating}</span>Avg Rating</div>
      </div>

      <div className="card">
        <h2>Bookings by Status</h2>
        <div className="status-breakdown">
          {Object.entries(stats.bookingsByStatus).map(([status, count]) => (
            <div key={status} className="status-item">
              <span className="status-count">{count}</span>
              <span className="status-label">{status}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Recent Bookings</h2>
        <table className="admin-table">
          <thead>
            <tr><th>Customer</th><th>Provider</th><th>Service</th><th>Status</th><th>Date</th></tr>
          </thead>
          <tbody>
            {stats.recentBookings.map((b) => (
              <tr key={b._id}>
                <td>{b.customer?.name}</td>
                <td>{b.provider?.name}</td>
                <td>{b.service?.name}</td>
                <td>{b.status}</td>
                <td>{new Date(b.createdAt).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;
