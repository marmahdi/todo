// /todo-app/src/components/TaskModal.js
import React, { useState, useEffect } from 'react';
import './TaskModal.css';

// `task` is null for "create" mode, or an existing task object for "edit" mode.
// `projects` is the list of projects so the user can assign one.
export default function TaskModal({ task, projects, onSave, onClose }) {
  const isEdit = Boolean(task);

  const [title, setTitle]             = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority]       = useState(task?.priority || 'medium');
  const [status, setStatus]           = useState(task?.status || 'not_started');
  const [deadline, setDeadline]       = useState(
    task?.deadline ? task.deadline.slice(0, 10) : ''
  );
  const [projectId, setProjectId]     = useState(task?.project_id || '');
  const [error, setError]             = useState('');
  const [saving, setSaving]           = useState(false);

  // Close on Escape
  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave({
        title: title.trim(),
        description,
        priority,
        status,
        deadline: deadline ? new Date(deadline).toISOString() : null,
        project_id: projectId ? Number(projectId) : null,
      });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <h3>{isEdit ? 'Edit Task' : 'Add Task'}</h3>

        {error && <p className="error-msg">{error}</p>}

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label>Title</label>
            <input
              className="input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="What needs to be done?"
              autoFocus
            />
          </div>

          <div className="field">
            <label>Description</label>
            <textarea
              className="input"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Add more detail (optional)"
            />
          </div>

          <div className="field-row">
            <div className="field">
              <label>Priority</label>
              <select className="input" value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div className="field">
              <label>Status</label>
              <select className="input" value={status} onChange={e => setStatus(e.target.value)}>
                <option value="not_started">Not Started</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>
          </div>

          <div className="field-row">
            <div className="field">
              <label>Deadline</label>
              <input
                type="date"
                className="input"
                value={deadline}
                onChange={e => setDeadline(e.target.value)}
              />
            </div>

            <div className="field">
              <label>Project</label>
              <select className="input" value={projectId} onChange={e => setProjectId(e.target.value)}>
                <option value="">No project</option>
                {projects.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving…' : isEdit ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
