import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getApiError } from '../api/client';
import { useAuth } from '../context/AuthContext';
import JobCard from '../components/JobCard';
import Loader from '../components/Loader';
import ErrorMessage from '../components/ErrorMessage';

const INITIAL_FILTERS = {
  search: '',
  skill: '',
  minBudget: '',
  maxBudget: '',
};

export default function Jobs() {
  const { user } = useAuth();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [applied, setApplied] = useState(INITIAL_FILTERS);
  const [page, setPage] = useState(1);
  const [jobs, setJobs] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 9 };
      if (applied.search.trim()) params.search = applied.search.trim();
      if (applied.skill.trim()) params.skill = applied.skill.trim();
      if (applied.minBudget !== '') params.minBudget = applied.minBudget;
      if (applied.maxBudget !== '') params.maxBudget = applied.maxBudget;

      const res = await api.get('/jobs', { params });
      setJobs(res.data.data);
      setPagination(res.data.pagination);
    } catch (err) {
      setError(getApiError(err).message);
    } finally {
      setLoading(false);
    }
  }, [page, applied]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (e) => {
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    setApplied(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setApplied(INITIAL_FILTERS);
    setPage(1);
  };

  return (
    <div>
      <section className="hero-banner">
        <div>
          <h1>Find Quality Freelance Work</h1>
          <p>
            Browse open projects, submit transparent bids, and track milestone-backed delivery.
          </p>
        </div>
        {user?.role === 'client' ? (
          <Link to="/post-job" className="btn btn-light">
            + Post a Job
          </Link>
        ) : !user ? (
          <Link to="/register" className="btn btn-light">
            Get Started
          </Link>
        ) : null}
      </section>

      <form className="filters-panel filters-bar" onSubmit={handleSearch}>
        <input
          name="search"
          type="text"
          className="input"
          placeholder="Search title or description..."
          value={filters.search}
          onChange={handleFilterChange}
        />
        <input
          name="skill"
          type="text"
          className="input"
          placeholder="Skill (e.g. React)"
          value={filters.skill}
          onChange={handleFilterChange}
        />
        <input
          name="minBudget"
          type="number"
          min="0"
          className="input"
          placeholder="Min $"
          value={filters.minBudget}
          onChange={handleFilterChange}
        />
        <input
          name="maxBudget"
          type="number"
          min="0"
          className="input"
          placeholder="Max $"
          value={filters.maxBudget}
          onChange={handleFilterChange}
        />
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button type="submit" className="btn btn-primary">
            Filter
          </button>
          <button type="button" className="btn btn-outline" onClick={handleReset}>
            Reset
          </button>
        </div>
      </form>

      {loading && <Loader text="Loading jobs..." />}
      {!loading && error && <ErrorMessage message={error} onRetry={fetchJobs} />}

      {!loading && !error && jobs.length === 0 && (
        <div className="state-box">
          <p>No open jobs match your filters.</p>
        </div>
      )}

      {!loading && !error && jobs.length > 0 && (
        <>
          <div className="grid-cards">
            {jobs.map((job) => (
              <JobCard key={job._id} job={job} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="btn btn-sm btn-outline"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                Page {pagination.page} of {pagination.pages} ({pagination.total} jobs)
              </span>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                disabled={page >= pagination.pages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
