import { LogOut, User, Shield, Home, Settings, Bell, Search } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

const Header = () => {
  const { user, logout } = useAuth();

  return (
    <header className="modern-header">
      <div className="container">
        <div className="header-content">
          <div className="header-left">
            <div className="logo">
              <div className="logo-icon">
                <Home size={24} />
              </div>
              <h1>TaskFlow</h1>
            </div>
            <nav className="nav-menu">
              <a href="#" className="nav-item active">
                <Home size={16} />
                Dashboard
              </a>
              <a href="#" className="nav-item">
                <Settings size={16} />
                Settings
              </a>
            </nav>
          </div>
          
          <div className="header-right">
            <div className="search-box">
              <Search size={16} />
              <input type="text" placeholder="Search tasks..." />
            </div>
            
            <button className="notification-btn">
              <Bell size={18} />
              <span className="notification-badge">3</span>
            </button>
            
            <div className="user-profile">
              <div className="user-avatar">
                <User size={16} />
              </div>
              <div className="user-details">
                <span className="user-name">{user?.name}</span>
                <span className={`user-role ${user?.role === 'admin' ? 'role-admin' : 'role-user'}`}>
                  {user?.role === 'admin' && <Shield size={12} />}
                  {user?.role}
                </span>
              </div>
            </div>
            
            <button className="logout-btn" onClick={logout}>
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;