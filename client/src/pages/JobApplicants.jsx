import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function JobApplicants() {
  const { id } = useParams();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const fetchApplicants = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/jobs/${id}/applications`);
      setApplications(res.data.data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const handleDecision = async (appId, status) => {
    setUpdatingId(appId);
    setError('');
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      await fetchApplicants();
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Job Applicants</h1>
        <Link to="/my-jobs" className="btn btn-sm btn-outline">
          &larr; Back to My Jobs
        </Link>
      </div>

      {loading && <Loader text="Loading applicants..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchApplicants} />}

      {!loading && !error && applications.length === 0 && (
        <div className="state-box">
          <p>No freelancers have applied to this job yet.</p>
        </div>
      )}

      {!loading && !error && applications.length > 0 && (
        <div className="stack">
          {applications.map((app) => (
            <article key={app._id} className="card">
              <div className="meta-row" style={{ marginBottom: '0.5rem' }}>
                <div>
                  <strong>{app.freelancer?.name || 'Freelancer'}</strong>{' '}
                  <span style={{ color: 'var(--muted)' }}>({app.freelancer?.email})</span>
                </div>
                <span className={`badge badge-${app.status}`}>{app.status}</span>
              </div>

              <p style={{ marginBottom: '0.5rem' }}>
                <strong>Bid:</strong> ${app.bidAmount}
              </p>
              <p style={{ whiteSpace: 'pre-wrap', color: 'var(--muted)' }}>{app.proposal}</p>

              {app.status === 'pending' && (
                <div className="actions-row">
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    disabled={updatingId === app._id}
                    onClick={() => handleDecision(app._id, 'accepted')}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    disabled={updatingId === app._id}
                    onClick={() => handleDecision(app._id, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
