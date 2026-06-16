import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

import Navbar        from './components/shared/Navbar';
import Landing       from './pages/Landing';
import Login         from './pages/Login';
import Register      from './pages/Register';
import Dashboard     from './pages/Dashboard';
import AdminPanel    from './pages/AdminPanel';
import Analytics     from './pages/Analytics';
import AIMatcher     from './pages/AIMatcher';
import Campaigns     from './pages/Campaigns';
import NotFound      from './pages/NotFound';
import Spinner       from './components/shared/Spinner';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return user ? children : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  if (!user)             return <Navigate to="/login"     replace />;
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <Spinner />;
  return !user ? children : <Navigate to="/dashboard" replace />;
};

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <Routes>
        <Route path="/"          element={<Landing />} />
        <Route path="/campaigns" element={<Campaigns />} />

        <Route path="/login"    element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/ai-matcher" element={<PrivateRoute><AIMatcher /></PrivateRoute>} />

        <Route path="/admin"           element={<AdminRoute><AdminPanel /></AdminRoute>} />
        <Route path="/admin/analytics" element={<AdminRoute><Analytics /></AdminRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}
