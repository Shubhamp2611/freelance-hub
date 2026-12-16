import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import ErrorMessage from '../components/ErrorMessage';

export default function PostJob() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    description: '',
    budget: '',
    skillsText: '',
  });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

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
      await api.post('/jobs', {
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

  return (
    <div className="card form-card">
      <h1 className="page-title" style={{ marginBottom: '1rem' }}>
        Post a New Job
      </h1>
      <ErrorMessage message={error} />

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title (5-100 characters)</label>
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
          <label htmlFor="description">Description (20-2000 characters)</label>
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
          <label htmlFor="skillsText">Skills (comma-separated, max 10)</label>
          <input
            id="skillsText"
            name="skillsText"
            type="text"
            className="input"
            placeholder="React, Node.js, MongoDB"
            value={form.skillsText}
            onChange={handleChange}
          />
          {fieldErrors.skills && <span className="field-error">{fieldErrors.skills}</span>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Publishing...' : 'Publish Job'}
        </button>
      </form>
    </div>
  );
}
