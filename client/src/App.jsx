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

function Placeholder({ title }) {
  return (
    <div className="card">
      <h1 className="page-title">{title}</h1>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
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
                  <Placeholder title="My Applications" />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Placeholder title="404 — Page Not Found" />} />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
