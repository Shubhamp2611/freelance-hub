import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          FreelanceHub
        </Link>

        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">
            Browse Jobs
          </NavLink>

          {user?.role === 'client' && (
            <>
              <NavLink to="/post-job" className="nav-link">
                Post Job
              </NavLink>
              <NavLink to="/my-jobs" className="nav-link">
                My Jobs
              </NavLink>
            </>
          )}

          {user?.role === 'freelancer' && (
            <NavLink to="/my-applications" className="nav-link">
              My Applications
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-pill">
                {user.name} <span className="role-tag">{user.role}</span>
              </span>
              <button type="button" className="btn btn-sm btn-outline" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className="btn btn-sm btn-outline">
                Login
              </NavLink>
              <NavLink to="/register" className="btn btn-sm btn-primary">
                Register
              </NavLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
