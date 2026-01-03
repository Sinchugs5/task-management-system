import { LogOut, User, Shield } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="container">
        <div className="header-content">
          <h1>Task Manager</h1>
          <div className="user-info">
            <div className="flex items-center gap-2">
              <User size={16} />
              <span>Welcome, {user?.name}</span>
            </div>
            <span className={`badge ${user?.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
              {user?.role === 'admin' && <Shield size={12} />}
              {user?.role}
            </span>
            <button className="btn btn-danger" onClick={logout}>
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;