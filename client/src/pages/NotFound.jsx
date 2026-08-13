import { Link } from 'react-router-dom';

const NotFound = () => (
  <div className="container section not-found">
    <h1>404</h1>
    <p>The page you're looking for doesn't exist.</p>
    <Link to="/" className="btn btn-primary">Go Home</Link>
  </div>
);

export default NotFound;
