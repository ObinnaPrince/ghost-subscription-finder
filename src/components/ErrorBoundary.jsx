import React from 'react';
import { Ghost } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary]', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          fontFamily: 'var(--font-sans)',
          background: 'var(--bg-core)',
          color: 'var(--text-primary)',
        }}>
          <div className="card glass-panel" style={{
            maxWidth: '480px',
            width: '100%',
            padding: '48px',
            textAlign: 'center',
          }}>
            <div style={{
              display: 'inline-flex',
              padding: '16px',
              background: 'rgba(255, 42, 95, 0.1)',
              borderRadius: '50%',
              marginBottom: '24px',
            }}>
              <Ghost size={48} color="var(--accent-red)" />
            </div>

            <h1 style={{ fontSize: '1.8rem', marginBottom: '12px' }}>
              Something went wrong
            </h1>
            <p className="text-secondary" style={{ marginBottom: '24px', lineHeight: '1.6' }}>
              An unexpected error occurred. Your data is safe — nothing was uploaded anywhere.
            </p>

            <button
              className="btn btn-primary"
              onClick={() => window.location.href = '/'}
              style={{ width: '100%' }}
            >
              Go Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
