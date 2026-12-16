import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function JobDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [proposal, setProposal] = useState('');
  const [bidAmount, setBidAmount] = useState('');
  const [applyError, setApplyError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [applySuccess, setApplySuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data.data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const handleApply = async (e) => {
    e.preventDefault();
    setApplyError('');
    setFieldErrors({});
    setApplySuccess('');
    setSubmitting(true);

    try {
      await api.post(`/jobs/${id}/applications`, {
        proposal,
        bidAmount: Number(bidAmount),
      });
      setApplySuccess('Application submitted successfully!');
      setProposal('');
      setBidAmount('');
    } catch (err) {
      const parsed = getApiError(err);
      setApplyError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading job details..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchJob} />;
  if (!job) return null;

  return (
    <div className="stack">
      <div>
        <Link to="/" className="btn btn-sm btn-outline">
          &larr; Back to Jobs
        </Link>
      </div>

      <article className="card stack">
        <div className="meta-row">
          <span className={`badge badge-${job.status}`}>{job.status}</span>
          <strong style={{ fontSize: '1.15rem' }}>Budget: ${job.budget}</strong>
        </div>

        <h1 className="page-title">{job.title}</h1>
        <p style={{ color: 'var(--muted)', fontSize: '0.92rem' }}>
          Posted by {job.client?.name || 'Client'}
        </p>

        <p style={{ whiteSpace: 'pre-wrap' }}>{job.description}</p>

        {job.skills?.length > 0 && (
          <div className="skills-list">
            {job.skills.map((skill) => (
              <span key={skill} className="skill-chip">
                {skill}
              </span>
            ))}
          </div>
        )}
      </article>

      {user?.role === 'freelancer' && job.status === 'open' && (
        <section className="card">
          <h2 style={{ fontSize: '1.2rem', marginBottom: '1rem' }}>Apply for this Job</h2>

          {applySuccess && <div className="alert alert-success">{applySuccess}</div>}
          <ErrorMessage message={applyError} />

          <form onSubmit={handleApply}>
            <div className="form-group">
              <label htmlFor="proposal">Proposal (20-1000 characters)</label>
              <textarea
                id="proposal"
                className="textarea"
                value={proposal}
                onChange={(e) => setProposal(e.target.value)}
                required
              />
              {fieldErrors.proposal && <span className="field-error">{fieldErrors.proposal}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="bidAmount">Bid Amount ($)</label>
              <input
                id="bidAmount"
                type="number"
                min="1"
                className="input"
                value={bidAmount}
                onChange={(e) => setBidAmount(e.target.value)}
                required
              />
              {fieldErrors.bidAmount && (
                <span className="field-error">{fieldErrors.bidAmount}</span>
              )}
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </section>
      )}

      {!user && job.status === 'open' && (
        <div className="card">
          <p>
            Want to apply? <Link to="/login">Login</Link> or <Link to="/register">Register</Link> as
            a freelancer.
          </p>
        </div>
      )}
    </div>
  );
}
