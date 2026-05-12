import { AlertTriangle, CheckCircle2, ChevronRight } from 'lucide-react';

export default function SubscriptionList({ subscriptions, total }) {
  return (
    <div className="card glass-panel animate-slide-up delay-300" style={{ padding: '24px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', flexWrap: 'wrap', gap: '8px' }}>
        <h2 style={{ margin: 0, fontSize: '1.5rem' }}>Subscriptions</h2>
        <span className="text-muted" style={{ fontSize: '0.85rem' }}>
          Showing {subscriptions.length}{total != null && total !== subscriptions.length ? ` of ${total}` : ''}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {subscriptions.map((sub, idx) => (
          <div
            key={`${sub.merchant}-${idx}`}
            className="card"
            style={{
              padding: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              background: 'var(--bg-core)',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            {/* Left: icon + info */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: '1 1 auto', minWidth: 0 }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '12px',
                background: sub.isGhost ? 'rgba(255,42,95,0.1)' : 'rgba(52,211,153,0.1)',
                color: sub.isGhost ? 'var(--accent-red)' : 'var(--accent-green)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                {sub.isGhost ? <AlertTriangle size={24} /> : <CheckCircle2 size={24} />}
              </div>

              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                  <h4 style={{ fontSize: '1.05rem', margin: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '220px' }}>
                    {sub.merchant}
                  </h4>
                  {sub.isGhost
                    ? <span className="badge badge-ghost">Ghost</span>
                    : <span className="badge badge-active">Active</span>
                  }
                </div>
                <div className="text-muted" style={{ fontSize: '0.85rem', marginTop: '4px' }}>
                  {sub.isGhost ? sub.ghostReason : sub.category}
                </div>
              </div>
            </div>

            {/* Right: amount */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexShrink: 0 }}>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '1.15rem', fontWeight: '600' }}>
                  ₦{sub.amount.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className="text-muted" style={{ fontSize: '0.8rem' }}>/mo</div>
              </div>
              <ChevronRight size={18} className="text-muted" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
