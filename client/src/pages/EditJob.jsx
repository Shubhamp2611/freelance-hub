import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

export default function EditJob() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    budget: '',
    skillsText: '',
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const res = await api.get(`/jobs/${id}`);
      const job = res.data.data;
      setForm({
        title: job.title || '',
        description: job.description || '',
        budget: String(job.budget ?? ''),
        skillsText: (job.skills || []).join(', '),
      });
    } catch (err) {
      setLoadError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setSubmitting(true);

    const skills = form.skillsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await api.put(`/jobs/${id}`, {
        title: form.title,
        description: form.description,
        budget: Number(form.budget),
        skills,
      });
      navigate('/my-jobs');
    } catch (err) {
      const parsed = getApiError(err);
      setError(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader text="Loading job..." />;
  if (loadError) return <ErrorMessage message={loadError} onRetry={fetchJob} />;

  return (
    <div className="card form-card">
      <div className="page-header">
        <h1 className="page-title">Edit Job</h1>
        <Link to="/my-jobs" className="btn btn-sm btn-outline">
          Cancel
        </Link>
      </div>
      <ErrorMessage message={error} />

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            type="text"
            className="input"
            value={form.title}
            onChange={handleChange}
            required
          />
          {fieldErrors.title && <span className="field-error">{fieldErrors.title}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            className="textarea"
            value={form.description}
            onChange={handleChange}
            required
          />
          {fieldErrors.description && (
            <span className="field-error">{fieldErrors.description}</span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="budget">Budget ($)</label>
          <input
            id="budget"
            name="budget"
            type="number"
            min="1"
            className="input"
            value={form.budget}
            onChange={handleChange}
            required
          />
          {fieldErrors.budget && <span className="field-error">{fieldErrors.budget}</span>}
        </div>

        <div className="form-group">
          <label htmlFor="skillsText">Skills (comma-separated)</label>
          <input
            id="skillsText"
            name="skillsText"
            type="text"
            className="input"
            value={form.skillsText}
            onChange={handleChange}
          />
          {fieldErrors.skills && <span className="field-error">{fieldErrors.skills}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
