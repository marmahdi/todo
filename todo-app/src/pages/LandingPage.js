// /todo-app/src/pages/LandingPage.js
import React from 'react';
import './LandingPage.css';
import bg from "../assets/background.png";
import logo from "../assets/logo.png";


export default function LandingPage({ onGetStarted, onLearnMore }) {
  return (
    <div className="landing" style={{ backgroundImage: `url(${bg})` }}>
      <header className="landing-nav">
        <div className="landing-logo">
          <img src={logo} alt="FlowUp Logo" className="logo-mark" />
        </div>
      </header>

      <section className="hero">
        <h1>Turn tasks into progress.</h1>
        <p className="hero-sub">
          Organize your work, track deadlines, and stay focused.
        </p>
        <div className="hero-actions">
          <button className="btn btn-primary btn-lg" onClick={onGetStarted}>
            Start now
          </button>
        </div>
      </section>

      <section className="features" id="features">
        <div className="feature-card">
          <div className="feature-icon">🎯</div>
          <h3>Smart Priorities</h3>
          <p>Focus on what matters most.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">⏰</div>
          <h3>Deadlines</h3>
          <p>Never miss an important task.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📈</div>
          <h3>Progress Tracking</h3>
          <p>See how productive you've been.</p>
        </div>
      </section>

      <footer className="landing-footer">
        <span>© {new Date().getFullYear()} FlowUp</span>
        <span className="footer-tagline">Built for people who get things done.</span>
      </footer>
    </div>
  );
}
