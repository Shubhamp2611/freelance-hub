import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function JobMilestones() {
  const { id } = useParams();
  const { user } = useAuth();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [actingId, setActingId] = useState(null);

  const fetchMilestones = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/jobs/${id}/milestones`);
      setData(res.data.data);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMilestones();
  }, [fetchMilestones]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError('');
    setFieldErrors({});
    setSubmitting(true);
    try {
      await api.post(`/jobs/${id}/milestones`, {
        title,
        amount: Number(amount),
      });
      setTitle('');
      setAmount('');
      await fetchMilestones();
    } catch (err) {
      const parsed = getApiError(err);
      setFormError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (milestoneId, action) => {
    setActingId(milestoneId);
    setError('');
    try {
      await api.patch(`/milestones/${milestoneId}/${action}`);
      await fetchMilestones();
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setActingId(null);
    }
  };

  if (loading) return <Loader text="Loading milestones..." />;
  if (error && !data) return <ErrorMessage message={error} onRetry={fetchMilestones} />;
  if (!data) return null;

  const { job, milestones, summary } = data;
  const backPath = user?.role === 'client' ? '/my-jobs' : '/my-applications';

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">Milestones &amp; Payments</h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.95rem' }}>
            {job.title} (Job budget: ${job.budget})
          </p>
        </div>
        <Link to={backPath} className="btn btn-sm btn-outline">
          &larr; Back
        </Link>
      </div>

      <ErrorMessage message={error} />

      <div className="summary-grid">
        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Total Milestones</div>
          <strong style={{ fontSize: '1.35rem' }}>${summary.totalAmount}</strong>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Paid (Simulated)</div>
          <strong style={{ fontSize: '1.35rem', color: 'var(--success)' }}>
            ${summary.paidAmount}
          </strong>
        </div>
        <div className="card">
          <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>Remaining</div>
          <strong style={{ fontSize: '1.35rem' }}>${summary.remainingAmount}</strong>
        </div>
      </div>

      {user?.role === 'client' && (
        <section className="card">
          <h2 style={{ fontSize: '1.1rem', marginBottom: '0.75rem' }}>Add Milestone</h2>
          <ErrorMessage message={formError} />
          <form onSubmit={handleCreate} className="milestone-form">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="m-title">Task / Milestone Title</label>
              <input
                id="m-title"
                type="text"
                className="input"
                placeholder="e.g. API Integration & Tests"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
              {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="m-amount">Amount ($)</label>
              <input
                id="m-amount"
                type="number"
                min="1"
                className="input"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              {fieldErrors.amount && <span className="field-error">{fieldErrors.amount}</span>}
            </div>

            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Milestone'}
            </button>
          </form>
        </section>
      )}

      {milestones.length === 0 ? (
        <div className="state-box">
          <p>No milestones created for this job yet.</p>
        </div>
      ) : (
        <div className="stack">
          {milestones.map((m) => (
            <article key={m._id} className="card">
              <div className="meta-row" style={{ marginBottom: '0.4rem' }}>
                <span className={`badge badge-${m.status}`}>{m.status}</span>
                <strong>${m.amount}</strong>
              </div>
              <h3 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{m.title}</h3>
              {m.paidAt && (
                <p style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
                  Paid on {new Date(m.paidAt).toLocaleDateString()}
                </p>
              )}

              {user?.role === 'freelancer' && m.status === 'pending' && (
                <div className="actions-row">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    disabled={actingId === m._id}
                    onClick={() => handleAction(m._id, 'complete')}
                  >
                    {actingId === m._id ? 'Updating...' : 'Mark Completed'}
                  </button>
                </div>
              )}

              {user?.role === 'client' && m.status === 'completed' && (
                <div className="actions-row">
                  <button
                    type="button"
                    className="btn btn-sm btn-success"
                    disabled={actingId === m._id}
                    onClick={() => handleAction(m._id, 'pay')}
                  >
                    {actingId === m._id ? 'Processing...' : 'Release Payment'}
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
