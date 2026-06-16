import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location  = useLocation();
  const navigate  = useNavigate();
  const isActive  = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="font-semibold text-gray-900 text-sm">GreenRoots</span>
        </Link>

        {/* Nav links */}
        <div className="hidden sm:flex items-center gap-1">
          <NavLink to="/"          label="Home"      active={isActive('/')} />
          <NavLink to="/campaigns" label="Campaigns" active={isActive('/campaigns')} />
          {user && (
            <>
              <NavLink to="/dashboard"  label="My Dashboard" active={isActive('/dashboard')} />
              <NavLink to="/ai-matcher" label="AI Matcher"   active={isActive('/ai-matcher')} />
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin"           label="Admin"     active={location.pathname.startsWith('/admin') && location.pathname === '/admin'} />
              <NavLink to="/admin/analytics" label="Analytics" active={isActive('/admin/analytics')} />
            </>
          )}
        </div>

        {/* Right side */}
        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <Link to="/login"
                className="text-sm text-gray-600 px-3 py-1.5 hover:text-gray-900 transition-colors">
                Login
              </Link>
              <Link to="/register" className="btn-primary text-xs py-1.5 px-3">
                <i className="ti ti-user-plus" /> Join
              </Link>
            </>
          ) : (
            <div className="flex items-center gap-3">
              {user.status === 'pending' && (
                <span className="badge-amber text-xs">Pending approval</span>
              )}
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-green-50 flex items-center justify-center text-green-900 text-xs font-semibold border border-green-100">
                  {user.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                </div>
                <span className="text-sm text-gray-700 hidden sm:block">{user.name?.split(' ')[0]}</span>
              </div>
              <button onClick={handleLogout}
                className="text-xs text-gray-400 hover:text-gray-700 transition-colors">
                <i className="ti ti-logout" />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}

function NavLink({ to, label, active }) {
  return (
    <Link to={to}
      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
        active
          ? 'bg-green-50 text-green-900 font-medium'
          : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
      }`}>
      {label}
    </Link>
  );
}
