import { useState } from 'react';
import { AlertOctagon, X, CheckCircle } from 'lucide-react';

export default function GhostAlertCard({ ghost, onDismiss }) {
  const [dismissed, setDismissed] = useState(false);

  if (!ghost || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    onDismiss?.();
  };

  return (
    <div
      className="card glass-panel animate-fade-in"
      style={{
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        border: '1px solid rgba(255, 42, 95, 0.4)',
        boxShadow: 'var(--shadow-glow-red)',
        marginBottom: '40px',
        animation: 'fadeIn var(--transition-slow) forwards, pulse-glow 2s ease-in-out 1s 3',
      }}
    >
      {/* Left accent bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--accent-red)' }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '20px', flex: 1, minWidth: 0 }}>
          <div style={{ padding: '16px', background: 'rgba(255, 42, 95, 0.1)', borderRadius: '16px', color: 'var(--accent-red)', flexShrink: 0 }}>
            <AlertOctagon size={32} />
          </div>

          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h3 className="text-gradient-alert" style={{ fontSize: '1.3rem', margin: 0 }}>High Priority Ghost Found!</h3>
              <span className="badge badge-ghost">Action Required</span>
            </div>
            <p className="text-secondary" style={{ marginTop: '8px', fontSize: '1rem', lineHeight: '1.6' }}>
              You're paying <strong>₦{ghost.amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}/mo</strong> for <strong>{ghost.merchant}</strong>.<br />
              Reason: {ghost.ghostReason}
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
          <button
            id="ghost-acknowledge-btn"
            className="btn btn-secondary"
            onClick={handleDismiss}
            style={{ padding: '12px 20px', fontSize: '0.9rem', whiteSpace: 'nowrap' }}
          >
            <CheckCircle size={16} /> I'll Check This
          </button>
          <button
            id="ghost-dismiss-btn"
            className="btn"
            onClick={handleDismiss}
            style={{ padding: '12px', color: 'var(--text-muted)' }}
            aria-label="Dismiss alert"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
