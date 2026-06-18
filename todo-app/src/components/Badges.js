// /todo-app/src/components/Badges.js
import React from 'react';

const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' };
const STATUS_LABELS = {
  not_started: 'Not Started',
  in_progress: 'In Progress',
  completed: 'Completed',
};

export function PriorityBadge({ priority }) {
  return (
    <span className={`badge priority-${priority}`}>
      {PRIORITY_LABELS[priority] || priority}
    </span>
  );
}

export function StatusBadge({ status }) {
  return (
    <span className={`badge status-${status}`}>
      {STATUS_LABELS[status] || status}
    </span>
  );
}

export { PRIORITY_LABELS, STATUS_LABELS };
