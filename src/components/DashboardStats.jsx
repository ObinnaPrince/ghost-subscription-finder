import { useEffect, useRef, useState } from 'react';
import { Wallet, Ghost, TrendingDown } from 'lucide-react';

function AnimatedNumber({ value, prefix = '', suffix = '', duration = 800 }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);

  useEffect(() => {
    const safeValue = isNaN(value) ? 0 : value;
    let start = 0;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      start = eased * safeValue;
      setDisplay(start);
      if (progress < 1) {
        ref.current = requestAnimationFrame(animate);
      }
    };

    ref.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(ref.current);
  }, [value, duration]);

  const formatted = display.toLocaleString('en-NG', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <span>{prefix}{formatted}{suffix}</span>
  );
}

export default function DashboardStats({ totalSpend, ghostSpend, totalGhosts }) {
  const safeTotalSpend = isNaN(totalSpend) ? 0 : totalSpend;
  const safeGhostSpend = isNaN(ghostSpend) ? 0 : ghostSpend;
  const safeTotalGhosts = isNaN(totalGhosts) ? 0 : totalGhosts;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px', marginBottom: '40px' }}>
      <div className="card glass-panel glow-hover animate-slide-up" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{ padding: '12px', background: 'rgba(34, 211, 238, 0.1)', borderRadius: '12px', color: 'var(--accent-cyan)' }}>
            <Wallet size={24} />
          </div>
          <h3 className="text-secondary" style={{ fontSize: '1rem', fontWeight: 500, margin: 0 }}>Total Monthly Spend</h3>
        </div>
        <div style={{ fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
          <AnimatedNumber value={safeTotalSpend} prefix="₦" />
          <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span>
        </div>
      </div>

      <div className="card glass-panel glow-hover animate-slide-up delay-100" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', right: '-20px', top: '-10px', color: 'rgba(255, 42, 95, 0.03)', pointerEvents: 'none' }}>
          <Ghost size={140} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px', position: 'relative' }}>
          <div style={{ padding: '12px', background: 'rgba(255, 42, 95, 0.1)', borderRadius: '12px', color: 'var(--accent-red)' }}>
            <Ghost size={24} />
          </div>
          <h3 className="text-secondary" style={{ fontSize: '1rem', fontWeight: 500, margin: 0 }}>Ghost Subscriptions</h3>
        </div>
        <div style={{ fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 700, fontFamily: 'var(--font-display)', position: 'relative' }}>
          {safeTotalGhosts} <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Found</span>
        </div>
      </div>

      <div className="card glass-panel glow-hover animate-slide-up delay-200" style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '16px' }}>
          <div style={{ padding: '12px', background: 'rgba(192, 132, 252, 0.1)', borderRadius: '12px', color: 'var(--accent-purple)' }}>
            <TrendingDown size={24} />
          </div>
          <h3 className="text-secondary" style={{ fontSize: '1rem', fontWeight: 500, margin: 0 }}>Potential Savings</h3>
        </div>
        <div className="text-gradient-accent" style={{ fontSize: 'clamp(1.6rem, 4vw, 2.5rem)', fontWeight: 700, fontFamily: 'var(--font-display)' }}>
          <AnimatedNumber value={safeGhostSpend} prefix="₦" />
          <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>/mo</span>
        </div>
      </div>
    </div>
  );
}
