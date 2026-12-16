import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const fetchMyJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/jobs/mine');
      setJobs(res.data.data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMyJobs();
  }, [fetchMyJobs]);

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job and all of its applications?')) return;
    setDeletingId(jobId);
    setError('');
    try {
      await api.delete(`/jobs/${jobId}`);
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">My Posted Jobs</h1>
        <Link to="/post-job" className="btn btn-primary">
          + Post Job
        </Link>
      </div>

      {loading && <Loader text="Loading your jobs..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchMyJobs} />}

      {!loading && !error && jobs.length === 0 && (
        <div className="state-box">
          <p style={{ marginBottom: '0.75rem' }}>You haven&apos;t posted any jobs yet.</p>
          <Link to="/post-job" className="btn btn-primary">
            Post Your First Job
          </Link>
        </div>
      )}

      {!loading && !error && jobs.length > 0 && (
        <div className="stack">
          {jobs.map((job) => (
            <article key={job._id} className="card">
              <div className="meta-row" style={{ marginBottom: '0.4rem' }}>
                <span className={`badge badge-${job.status}`}>{job.status}</span>
                <strong>${job.budget}</strong>
              </div>
              <h2 style={{ fontSize: '1.15rem', marginBottom: '0.35rem' }}>
                <Link to={`/jobs/${job._id}`}>{job.title}</Link>
              </h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>{job.description}</p>

              <div className="actions-row">
                <Link to={`/my-jobs/${job._id}/applicants`} className="btn btn-sm btn-primary">
                  View Applicants
                </Link>
                {job.status === 'closed' && (
                  <Link to={`/jobs/${job._id}/milestones`} className="btn btn-sm btn-success">
                    Milestones &amp; Payments
                  </Link>
                )}
                {job.status === 'open' && (
                  <Link to={`/jobs/${job._id}/edit`} className="btn btn-sm btn-outline">
                    Edit
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-sm btn-danger"
                  disabled={deletingId === job._id}
                  onClick={() => handleDelete(job._id)}
                >
                  {deletingId === job._id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
