import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

// ─── Theme initialisation (runs before first React paint to prevent FOUC) ────
// Reads localStorage('theme-preference') or falls back to OS preference.
// Applies 'dark-mode' class to document.body synchronously.
(function initTheme() {
  try {
    const stored = localStorage.getItem('theme-preference');
    if (stored === 'dark') {
      document.body.classList.add('dark-mode');
      return;
    }
    if (stored === 'light') return;
  } catch (_) {
    // localStorage unavailable
  }
  if (
    window.matchMedia &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    document.body.classList.add('dark-mode');
  }
})();
// ─────────────────────────────────────────────────────────────────────────────

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
