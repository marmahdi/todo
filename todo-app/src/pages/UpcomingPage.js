// /todo-app/src/pages/UpcomingPage.js
import React, { useState, useEffect } from 'react';
import { getUpcomingTasks } from '../api/client';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import './UpcomingPage.css';

function isDueToday(iso) {
  const date = new Date(iso);
  const today = new Date();

  return (
    date.getDate() === today.getDate() &&
    date.getMonth() === today.getMonth() &&
    date.getFullYear() === today.getFullYear()
  );
}

function formatDeadline(iso) {
  const date = new Date(iso);
  const today = new Date();
  const diffDays = Math.ceil((date - today) / 86400000);
  if (diffDays <= 0) return 'Due today';
  if (diffDays === 1) return 'Due tomorrow';
  return `Due ${date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}`;
}

export default function UpcomingPage() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getUpcomingTasks()
      .then(setTasks) // already sorted by deadline ASC from the backend
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Upcoming</h1>
      </div>
      <p className="page-subtitle">Tasks due in the next 7 days, soonest first.</p>

      {error && <p className="error-msg">{error}</p>}

      {!loading && (
        tasks.length === 0 ? (
          <div className="card">
            <p className="empty-state">Nothing due in the next 7 days. You're all caught up!</p>
          </div>
        ) : (
          <ul className="upcoming-page-list">
            {tasks.map(task => (
              <li
                key={task.id}
                className={`upcoming-card priority-${task.priority}`}
              >
                <div className="upcoming-card-dot" />

                <div className="upcoming-card-main">
                  <div className="upcoming-card-top">
                    <h3>{task.title}</h3>

                    <span
                      className={`upcoming-card-date ${isDueToday(task.deadline) ? 'due-today' : ''
                        }`}
                    >
                      {formatDeadline(task.deadline)}
                    </span>
                  </div>

                  <div className="upcoming-card-bottom">
                    <PriorityBadge priority={task.priority} />
                    <StatusBadge status={task.status} />
                  </div>
                </div>

              </li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}
