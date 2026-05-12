import { Ghost, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div className="card glass-panel animate-slide-up" style={{
        maxWidth: '480px',
        width: '100%',
        padding: '48px',
        textAlign: 'center',
      }}>
        <div style={{
          display: 'inline-flex',
          padding: '16px',
          background: 'rgba(192, 132, 252, 0.1)',
          borderRadius: '50%',
          marginBottom: '24px',
        }}>
          <Ghost size={56} color="var(--accent-purple)" style={{ opacity: 0.8 }} />
        </div>

        <h1 className="text-gradient" style={{ fontSize: '4rem', margin: '0 0 8px', lineHeight: 1 }}>
          404
        </h1>
        <p style={{ fontSize: '1.3rem', fontWeight: 600, marginBottom: '8px' }}>
          This page is a ghost
        </p>
        <p className="text-secondary" style={{ marginBottom: '32px', lineHeight: '1.6' }}>
          It either never existed or has vanished into thin air — much like those subscriptions you forgot about.
        </p>

        <Link to="/" className="btn btn-primary" style={{ width: '100%' }}>
          <ArrowLeft size={18} /> Back to Home
        </Link>
      </div>
    </div>
  );
}
