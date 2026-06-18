// /todo-app/src/components/Sidebar.js
import React from 'react';
import './Sidebar.css';
import logo from "../assets/logo.png";

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Dashboard', icon: '◧' },
  { key: 'tasks', label: 'My Tasks', icon: '✓' },
  { key: 'upcoming', label: 'Upcoming', icon: '◔' },
  { key: 'projects', label: 'Projects', icon: '◫' },
  { key: 'profile', label: 'Profile', icon: '◯' },
];

export default function Sidebar({ activePage, onNavigate, onLogout, user }) {
  return (
    <aside className="sidebar">
      <div className="landing-logo">
        <img src={logo} alt="FlowUp Logo" className="logo-mark" />
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <button
            key={item.key}
            className={`sidebar-link ${activePage === item.key ? 'active' : ''}`}
            onClick={() => onNavigate(item.key)}
          >
            <span className="sidebar-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">{user?.email?.[0]?.toUpperCase() || 'U'}</div>
          <span className="sidebar-email">{user?.email}</span>
        </div>
        <button className="sidebar-link logout" onClick={onLogout}>
          <span className="sidebar-icon">⏻</span> Logout
        </button>
      </div>
    </aside>
  );
}
