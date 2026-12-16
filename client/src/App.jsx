import { useEffect } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetail from './pages/JobDetail';
import PostJob from './pages/PostJob';
import EditJob from './pages/EditJob';
import MyJobs from './pages/MyJobs';
import JobApplicants from './pages/JobApplicants';
import MyApplications from './pages/MyApplications';
import JobMilestones from './pages/JobMilestones';
import NotFound from './pages/NotFound';

export default function App() {
  useEffect(() => {
    const handleMouseMove = (e) => {
      document.querySelectorAll('.card').forEach((card) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
        card.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-shell">
          <Navbar />
          <main className="container main-content">
            <Routes>
            <Route path="/" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/post-job"
              element={
                <ProtectedRoute role="client">
                  <PostJob />
                </ProtectedRoute>
              }
            />
            <Route
              path="/jobs/:id/edit"
              element={
                <ProtectedRoute role="client">
                  <EditJob />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-jobs"
              element={
                <ProtectedRoute role="client">
                  <MyJobs />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-jobs/:id/applicants"
              element={
                <ProtectedRoute role="client">
                  <JobApplicants />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-applications"
              element={
                <ProtectedRoute role="freelancer">
                  <MyApplications />
                </ProtectedRoute>
              }
            />
            <Route
              path="/jobs/:id/milestones"
              element={
                <ProtectedRoute>
                  <JobMilestones />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <footer className="footer">
          <div className="container">FreelanceHub &middot; Lightweight MERN Job Marketplace</div>
        </footer>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}
