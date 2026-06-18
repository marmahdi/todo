// /todo-app/src/pages/ProjectsPage.js
import React, { useState, useEffect } from 'react';
import { getProjects, createProject, deleteProject, getTasks, createTask } from '../api/client';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import TaskModal from '../components/TaskModal';
import './ProjectsPage.css';

const COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'];

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [tasksByProject, setTasksByProject] = useState({}); // { [projectId]: Task[] }
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showNewProject, setShowNewProject] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState(COLORS[0]);

  const [modalProjectId, setModalProjectId] = useState(undefined); // undefined = closed

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  async function toggleExpand(project) {
    if (expandedId === project.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(project.id);

    // Lazy-load tasks for this project only when first expanded
    if (!tasksByProject[project.id]) {
      try {
        const tasks = await getTasks(project.id);
        setTasksByProject(prev => ({ ...prev, [project.id]: tasks }));
      } catch (err) {
        setError(err.message);
      }
    }
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const project = await createProject(newName.trim(), newColor);
      setProjects([project, ...projects]);
      setNewName('');
      setShowNewProject(false);
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDeleteProject(id) {
    try {
      await deleteProject(id);
      setProjects(projects.filter(p => p.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddTaskToProject(fields) {
    const created = await createTask({ ...fields, project_id: modalProjectId });
    setTasksByProject(prev => ({
      ...prev,
      [modalProjectId]: [created, ...(prev[modalProjectId] || [])],
    }));
    setProjects(projects.map(p =>
      p.id === modalProjectId ? { ...p, task_count: p.task_count + 1 } : p
    ));
    setModalProjectId(undefined);
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>Projects</h1>
        <button className="btn btn-primary" onClick={() => setShowNewProject(true)}>
          + New Project
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {showNewProject && (
        <form className="card new-project-form" onSubmit={handleCreateProject}>
          <input
            className="input"
            placeholder="Project name"
            value={newName}
            onChange={e => setNewName(e.target.value)}
            autoFocus
          />
          <div className="color-picker">
            {COLORS.map(c => (
              <button
                key={c}
                type="button"
                className={`color-dot ${newColor === c ? 'selected' : ''}`}
                style={{ background: c }}
                onClick={() => setNewColor(c)}
              />
            ))}
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setShowNewProject(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">Create</button>
          </div>
        </form>
      )}

      {!loading && (
        projects.length === 0 && !showNewProject ? (
          <div className="card">
            <p className="empty-state">No projects yet. Create one to start grouping your tasks.</p>
          </div>
        ) : (
          <div className="project-list">
            {projects.map(project => (
              <div key={project.id} className="card project-card">
                <button className="project-card-header" onClick={() => toggleExpand(project)}>
                  <div className="project-card-title">
                    <span className="project-color-dot" style={{ background: project.color }} />
                    <span>{project.name}</span>
                  </div>
                  <div className="project-card-meta">
                    <span className="project-task-count">{project.task_count} tasks</span>
                    <span className="project-expand-icon">{expandedId === project.id ? '−' : '+'}</span>
                  </div>
                </button>

                {expandedId === project.id && (
                  <div className="project-tasks">
                    {(tasksByProject[project.id] || []).length === 0 ? (
                      <p className="empty-state small">No tasks in this project yet.</p>
                    ) : (
                      <ul className="project-task-list">
                        {(tasksByProject[project.id] || []).map(task => (
                          <li key={task.id} className="project-task-item">
                            <span>{task.title}</span>
                            <div className="project-task-badges">
                              <PriorityBadge priority={task.priority} />
                              <StatusBadge status={task.status} />
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="project-tasks-footer">
                      <button className="btn btn-secondary btn-sm" onClick={() => setModalProjectId(project.id)}>
                        + Add Task
                      </button>
                      <button className="btn btn-danger-ghost btn-sm" onClick={() => handleDeleteProject(project.id)}>
                        Delete Project
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {modalProjectId !== undefined && (
        <TaskModal
          task={null}
          projects={projects}
          onSave={handleAddTaskToProject}
          onClose={() => setModalProjectId(undefined)}
        />
      )}
    </div>
  );
}
