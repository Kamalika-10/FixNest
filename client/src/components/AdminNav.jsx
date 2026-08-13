import { NavLink } from 'react-router-dom';

const AdminNav = () => (
  <div className="admin-subnav container">
    <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'active' : '')}>Overview</NavLink>
    <NavLink to="/admin/users" className={({ isActive }) => (isActive ? 'active' : '')}>Users</NavLink>
    <NavLink to="/admin/services" className={({ isActive }) => (isActive ? 'active' : '')}>Services</NavLink>
    <NavLink to="/admin/bookings" className={({ isActive }) => (isActive ? 'active' : '')}>Bookings</NavLink>
  </div>
);

export default AdminNav;
