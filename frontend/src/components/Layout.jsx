import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Layout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => { await logout(); navigate('/login'); };

  const initials = user?.User_Name?.slice(0, 2).toUpperCase() || 'U';
  const today = new Date().toLocaleDateString('en-US', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="sidebar-brand-logo">🏗️</div>
          <div className="sidebar-brand-name">DAB Enterprise</div>
          <div className="sidebar-brand-sub">Store Management System</div>
        </div>

        <div className="sidebar-section">Main Menu</div>
        <nav>
          <NavLink to="/dashboard">
            <span className="nav-icon">📊</span> Dashboard
          </NavLink>
          <NavLink to="/stockin">
            <span className="nav-icon">📦</span> Stock In
          </NavLink>
          <NavLink to="/stockout">
            <span className="nav-icon">📤</span> Stock Out
          </NavLink>
        </nav>

        <div className="sidebar-section">Reports</div>
        <nav style={{ paddingTop: 0 }}>
          <NavLink to="/report">
            <span className="nav-icon">📋</span> Stock Report
          </NavLink>
        </nav>

        <div style={{ flex: 1 }} />

        <div className="sidebar-footer">
          <div className="user-card">
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <div className="user-name">{user?.User_Name}</div>
              <div className="user-role">Administrator</div>
            </div>
          </div>
          <button className="btn btn-secondary btn-full btn-sm" onClick={handleLogout}
            style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}>
            🚪 Sign Out
          </button>
        </div>
      </aside>

      <div className="main">
        <div className="topbar">
          <div className="topbar-left">
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <div className="topbar-right">
            <span className="topbar-date">📅 {today}</span>
          </div>
        </div>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
