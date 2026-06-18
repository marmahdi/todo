// src/pages/TodoPage.js
import React, { useState, useEffect } from 'react';
import { getTodos, createTodo, updateTodo, deleteTodo, logout } from '../api/client';

export default function TodoPage({ user, onLogout }) {
  const [todos, setTodos]     = useState([]);
  const [input, setInput]     = useState('');
  const [editId, setEditId]   = useState(null);
  const [editText, setEditText] = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(true);

  // Load todos from backend on mount
  useEffect(() => {
    getTodos()
      .then(setTodos)
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, []);


  async function handleAdd(e) {
    e.preventDefault();
    if (!input.trim()) return;
    try {
      const todo = await createTodo(input.trim());
      setTodos([todo, ...todos]);   // prepend so newest appears at top
      setInput('');
    } catch (err) {
      setError(err.message);
    }
  }


  async function handleToggle(todo) {
    try {
      const updated = await updateTodo(todo.id, { completed: !todo.completed });
      setTodos(todos.map(t => t.id === updated.id ? updated : t));
    } catch (err) {
      setError(err.message);
    }
  }


  async function handleSaveEdit(id) {
    if (!editText.trim()) return;
    try {
      const updated = await updateTodo(id, { title: editText.trim() });
      setTodos(todos.map(t => t.id === updated.id ? updated : t));
      setEditId(null);
    } catch (err) {
      setError(err.message);
    }
  }


  async function handleDelete(id) {
    try {
      await deleteTodo(id);
      setTodos(todos.filter(t => t.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }


  function handleLogout() {
    logout();       // clears token from localStorage
    onLogout();     // tells App.js to show the login page
  }


  return (
    <div className="container">
      <div className="top-bar">
        <h2>My To-Do List</h2>
        <div className="user-info">
          <span>{user?.email}</span>
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>

      {error && <p className="error-msg">{error}</p>}

      <form onSubmit={handleAdd} className="input-group">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          placeholder="Add a new task..."
        />
        <button type="submit">Add</button>
      </form>

      {loading ? (
        <p className="loading">Loading todos…</p>
      ) : (
        <ul className="todo-list">
          {todos.length === 0 && (
            <li className="empty-state">No todos yet. Add one above!</li>
          )}
          {todos.map(todo => (
            <li
              key={todo.id}
              className={`todo-item ${todo.completed ? 'completed' : ''}`}
            >
              {editId === todo.id ? (
                <input
                  type="text"
                  value={editText}
                  onChange={e => setEditText(e.target.value)}
                  className="edit-input"
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleSaveEdit(todo.id);
                    if (e.key === 'Escape') setEditId(null);
                  }}
                  autoFocus
                />
              ) : (
                <span onClick={() => handleToggle(todo)} className="todo-text">
                  {todo.title}
                </span>
              )}

              <div className="actions">
                {editId === todo.id ? (
                  <>
                    <button className="save-btn" onClick={() => handleSaveEdit(todo.id)}>Save</button>
                    <button className="cancel-btn" onClick={() => setEditId(null)}>Cancel</button>
                  </>
                ) : (
                  <button
                    className="edit-btn"
                    onClick={() => { setEditId(todo.id); setEditText(todo.title); }}
                  >
                    Edit
                  </button>
                )}
                <button className="delete-btn" onClick={() => handleDelete(todo.id)}>
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
