// /todo-app/src/components/AppShell.js
import React, { useState } from 'react';
import Sidebar from './Sidebar';
import DashboardPage from '../pages/DashboardPage';
import TasksPage from '../pages/TasksPage';
import UpcomingPage from '../pages/UpcomingPage';
import ProjectsPage from '../pages/ProjectsPage';
import ProfilePage from '../pages/ProfilePage';
import './AppShell.css';

export default function AppShell({ user, onLogout }) {
  const [activePage, setActivePage] = useState('dashboard');

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        onLogout={onLogout}
        user={user}
      />
      <main className="app-main">
        {activePage === 'dashboard' && <DashboardPage user={user} />}
        {activePage === 'tasks'     && <TasksPage />}
        {activePage === 'upcoming'  && <UpcomingPage />}
        {activePage === 'projects'  && <ProjectsPage />}
        {activePage === 'profile'   && <ProfilePage user={user} />}
      </main>
    </div>
  );
}
