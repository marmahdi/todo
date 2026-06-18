// /todo-app/src/App.js
import React, { useState } from 'react';
import './styles/design-system.css';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AppShell from './components/AppShell';
import { isLoggedIn, logout } from './api/client';

// 'landing' | 'login' | 'register' | 'app'
function App() {
  const [view, setView] = useState(isLoggedIn() ? 'app' : 'landing');
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user"));
  });

  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setView('app');
  }

  function handleLogout() {
    logout();
    setUser(null);
    setView('landing');
  }

  if (view === 'landing') {
    return (
      <LandingPage
        onGetStarted={() => setView('login')}
        onLearnMore={() => {
          document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' });
        }}
      />
    );
  }

  if (view === 'login') {
    return <LoginPage onLogin={handleLogin} onGoToRegister={() => setView('register')} />;
  }

  if (view === 'register') {
    return <RegisterPage onLogin={handleLogin} onGoToLogin={() => setView('login')} />;
  }

  return <AppShell user={user} onLogout={handleLogout} />;
}

export default App;
