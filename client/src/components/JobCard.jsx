import { Link } from 'react-router-dom';

export default function JobCard({ job }) {
  const preview =
    job.description.length > 130 ? `${job.description.slice(0, 130)}...` : job.description;

  return (
    <article className="card card-interactive stack" style={{ justifyContent: 'space-between' }}>
      <div>
        <div className="meta-row" style={{ marginBottom: '0.5rem' }}>
          <span className={`badge badge-${job.status}`}>{job.status}</span>
          <strong>${job.budget}</strong>
        </div>

        <h2 style={{ fontSize: '1.1rem', marginBottom: '0.4rem' }}>
          <Link to={`/jobs/${job._id}`}>{job.title}</Link>
        </h2>

        <p style={{ fontSize: '0.92rem', color: 'var(--muted)', marginBottom: '0.5rem' }}>
          {preview}
        </p>

        {job.skills?.length > 0 && (
          <div className="skills-list">
            {job.skills.map((skill) => (
              <span key={skill} className="skill-chip">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="meta-row" style={{ paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
        <span>By {job.client?.name || 'Client'}</span>
        <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-outline">
          View Details
        </Link>
      </div>
    </article>
  );
}
