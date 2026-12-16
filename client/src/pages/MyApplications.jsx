import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchApplications = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/applications/mine');
      setApplications(res.data.data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Applications</h1>
        <Link to="/" className="btn btn-outline">
          Browse More Jobs
        </Link>
      </div>

      {loading && <Loader text="Loading your applications..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchApplications} />}

      {!loading && !error && applications.length === 0 && (
        <div className="state-box">
          <p style={{ marginBottom: '0.75rem' }}>You haven&apos;t applied to any jobs yet.</p>
          <Link to="/" className="btn btn-primary">
            Explore Open Jobs
          </Link>
        </div>
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="stack">
          {applications.map((app) => (
            <article key={app._id} className="card">
              <div className="meta-row" style={{ marginBottom: '0.4rem' }}>
                <span className={`badge badge-${app.status}`}>Application: {app.status}</span>
                {app.job?.status && (
                  <span className={`badge badge-${app.job.status}`}>Job: {app.job.status}</span>
                )}
              </div>

              <h2 style={{ fontSize: '1.1rem', marginBottom: '0.35rem' }}>
                {app.job ? (
                  <Link to={`/jobs/${app.job._id}`}>{app.job.title}</Link>
                ) : (
                  'Job no longer available'
                )}
              </h2>

              <p style={{ marginBottom: '0.4rem' }}>
                <strong>Your Bid:</strong> ${app.bidAmount}
                {app.job?.budget ? ` (Job budget: $${app.job.budget})` : ''}
              </p>

              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--muted)', fontSize: '0.92rem' }}>
                {app.proposal}
              </p>

              {app.status === 'accepted' && app.job && (
                <div className="actions-row">
                  <Link to={`/jobs/${app.job._id}/milestones`} className="btn btn-sm btn-primary">
                    Milestones &amp; Payments
                  </Link>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
