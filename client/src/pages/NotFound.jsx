import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="state-box">
      <h1 className="page-title" style={{ marginBottom: '0.5rem' }}>
        404 — Page Not Found
      </h1>
      <p style={{ marginBottom: '1rem' }}>The page you requested does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to Home
      </Link>
    </div>
  );
}
