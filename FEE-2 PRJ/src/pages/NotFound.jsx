import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home, SearchCheck, Calendar } from 'lucide-react';

export const NotFound = () => {
  return (
    <div className="card" style={{ textAlign: 'center', padding: '60px 20px', maxWidth: '600px', margin: '40px auto' }}>
      <div
        style={{
          width: '72px',
          height: '72px',
          borderRadius: '50%',
          background: 'var(--primary-light)',
          color: 'var(--primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px auto'
        }}
      >
        <Compass size={36} />
      </div>

      <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--primary)' }}>404</h1>
      <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: '8px' }}>Page Not Found on Campus</h2>
      <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.92rem' }}>
        The link you followed might be broken, or the campus resource may have moved.
      </p>

      <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-primary btn-sm">
          <Home size={16} /> Campus Feed
        </Link>
        <Link to="/events" className="btn btn-secondary btn-sm">
          <Calendar size={16} /> Events & Fests
        </Link>
        <Link to="/lost-found" className="btn btn-secondary btn-sm">
          <SearchCheck size={16} /> Lost & Found
        </Link>
      </div>
    </div>
  );
};
