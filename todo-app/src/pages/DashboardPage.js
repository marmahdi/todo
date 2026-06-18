import React, { useState, useEffect } from 'react';
import { getTaskStats, getUpcomingTasks } from '../api/client';
import { PriorityBadge } from '../components/Badges';
import './DashboardPage.css';

function formatDeadline(iso) {
  const date = new Date(iso);
  const today = new Date();
  const diffDays = Math.ceil((date - today) / 86400000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function StatTrack({ label, value, total, color }) {
  const pct = total ? (value / total) * 100 : 0;
  const isEmpty = value === 0 || total === 0;

  return (
    <div className="stat-track">
      <div className="stat-track-header">
        <span className="stat-label">{label}</span>
        <span className="stat-value">{value}</span>
      </div>

      <div className="stat-track-bar">
        <div
          className="stat-track-fill"
          style={{
            width: `${isNaN(pct) ? 0 : pct}%`,
            background: isEmpty ? "transparent" : color,
            opacity: isEmpty ? 0.15 : 1,
          }}
        />
      </div>
    </div>
  );
}

export default function DashboardPage({ user }) {
  const [stats, setStats] = useState({ total: 0, completed: 0, in_progress: 0 });
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([getTaskStats(), getUpcomingTasks()])
      .then(([statsData, upcomingData]) => {
        setStats(statsData);
        setUpcoming(upcomingData.slice(0, 2));
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const email = user?.email || localStorage.getItem("email") || ""; const firstName = email.split("@")[0].replace(/[^a-zA-Z]/g, ""); const greeting = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1) : "there";
  return (
    <div className="page-content">
      <h1 className="welcome-title">Welcome back, {greeting}</h1>

      {error && <p className="error-msg">{error}</p>}

      {!loading && (
        <>
          <div className="stats-grid">
            <StatTrack label="Total Tasks" value={stats.total} total={stats.total} color="var(--brand)" />
            <StatTrack label="Completed" value={stats.completed} total={stats.total} color="var(--color-success)" />
            <StatTrack label="In Progress" value={stats.in_progress} total={stats.total} color="var(--color-warning)" />
          </div>

          <div className="upcoming-section">
            <h3 className="section-title">Upcoming Deadlines</h3>

            {upcoming.length === 0 ? (
              <div className="empty-state">Nothing due in the next 7 days.</div>
            ) : (
              <div className="upcoming-grid">
                {upcoming.map(task => (
                  <div key={task.id} className={`upcoming-card priority-${task.priority}`}>
                    <div className="upcoming-left">
                      <div className="upcoming-title">{task.title}</div>
                      <div className="upcoming-deadline">
                        {formatDeadline(task.deadline)}
                      </div>
                    </div>

                    <div className="upcoming-right">
                      <PriorityBadge priority={task.priority} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}