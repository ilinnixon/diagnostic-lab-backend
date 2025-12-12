// src/App.tsx
import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Booking from './pages/Booking';
import Admin from './pages/Admin';
import ToastProvider from './components/ToastProvider';
import './styles/index.css';

export default function App() {
  return (
    <ToastProvider>
      <div className="app-root">
        <header className="app-header">
          <div className="app-shell header-inner">
            <div className="brand">Diagnostic Lab</div>
            <nav className="nav">
              <Link to="/">Home</Link>
              <Link to="/admin">Admin</Link>
            </nav>
            <div style={{marginLeft:12}}>
              <button className="btn plain" onClick={() => document.body.classList.toggle('dark')}>🌓</button>
            </div>
          </div>
        </header>

        <main className="app-shell">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/booking/:slotId" element={<Booking />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}
