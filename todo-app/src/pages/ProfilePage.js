// /todo-app/src/pages/ProfilePage.js
import React from 'react';
import './ProfilePage.css';

export default function ProfilePage({ user }) {
  return (
    <div className="page-content">
      <h1>Profile</h1>

      <div className="card profile-card">
        <div className="profile-avatar-lg">
          {user?.email?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <p className="profile-email">{user?.email}</p>
          <p className="profile-joined">
            Member since {user?.created_at ? new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : '—'}
          </p>
        </div>
      </div>
    </div>
  );
}
