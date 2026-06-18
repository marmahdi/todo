// /todo-app/src/pages/TasksPage.js
import React, { useState, useEffect } from 'react';
import { getTasks, createTask, updateTask, deleteTask, getProjects } from '../api/client';
import { PriorityBadge, StatusBadge } from '../components/Badges';
import TaskModal from '../components/TaskModal';
import './TasksPage.css';

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function TasksPage() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalTask, setModalTask] = useState(undefined); // undefined = closed, null = create, object = edit

  useEffect(() => {
    loadData();
  }, []);

  function loadData() {
    setLoading(true);
    Promise.all([getTasks(), getProjects()])
      .then(([tasksData, projectsData]) => {
        setTasks(tasksData);
        setProjects(projectsData);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }

  async function handleSave(fields) {
    if (modalTask) {
      const updated = await updateTask(modalTask.id, fields);
      setTasks(tasks.map(t => t.id === updated.id ? updated : t));
    } else {
      const created = await createTask(fields);
      setTasks([created, ...tasks]);
    }
    setModalTask(undefined);
  }

  async function handleDelete(id) {
    try {
      await deleteTask(id);
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="page-content">
      <div className="page-header">
        <h1>My Tasks</h1>
        <button
          className="add-task-btn"
          onClick={() => setModalTask(null)}
        >
          <span>＋</span>
          Add Task
        </button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      {!loading && (
        <div>
          {tasks.length === 0 ? (
            <p className="empty-state">No tasks yet. Add your first one!</p>
          ) : (
            <div className="tasks-list">
              {tasks.map(task => (
                <div key={task.id} className="task-row-card">

                  <div className="task-row-top">
                    <div className="task-title">{task.title}</div>

                    <div className="task-row-actions">
                      <button className="btn-icon" onClick={() => setModalTask(task)}>✎</button>
                      <button className="btn-icon danger" onClick={() => handleDelete(task.id)}>🗑</button>
                    </div>
                  </div>

                  <div className="task-row-bottom">
                    <div className="task-tags">
                      <PriorityBadge priority={task.priority} />
                      <StatusBadge status={task.status} />
                    </div>

                    <div className="task-deadline">
                      {formatDate(task.deadline)}
                    </div>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {modalTask !== undefined && (
        <TaskModal
          task={modalTask}
          projects={projects}
          onSave={handleSave}
          onClose={() => setModalTask(undefined)}
        />
      )}
    </div>
  );
}
