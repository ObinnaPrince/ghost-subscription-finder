import { useMemo, useState, useCallback } from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { ArrowLeft, Download, Filter } from 'lucide-react';
import DashboardStats from '../components/DashboardStats';
import GhostAlertCard from '../components/GhostAlertCard';
import SubscriptionList from '../components/SubscriptionList';
import { analyzeSubscriptions } from '../services/subscriptionAnalyzer';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'ghost', label: 'Ghosts' },
  { key: 'active', label: 'Active' },
];

export default function Dashboard() {
  const location = useLocation();
  const rawTransactions = location.state?.transactions;
  const isDemo = location.state?.isDemo;

  // useMemo MUST be called unconditionally (before any early returns)
  const { subscriptions, stats, topGhost } = useMemo(() => {
    if (!rawTransactions || rawTransactions.length === 0) {
      return { subscriptions: [], stats: { totalSpend: 0, ghostSpend: 0, ghostCount: 0 }, topGhost: null };
    }

    const subs = analyzeSubscriptions(rawTransactions);

    let total = 0;
    let ghostSpend = 0;
    let ghostCount = 0;
    let top = null;

    subs.forEach(s => {
      total += s.amount;
      if (s.isGhost) {
        ghostSpend += s.amount;
        ghostCount++;
        if (!top || s.amount > top.amount) {
          top = s;
        }
      }
    });

    return {
      subscriptions: subs,
      stats: { totalSpend: total, ghostSpend, ghostCount },
      topGhost: top,
    };
  }, [rawTransactions]);

  const [filter, setFilter] = useState('all');
  const [ghostDismissed, setGhostDismissed] = useState(false);

  // Now safe to guard
  if (!rawTransactions || rawTransactions.length === 0) {
    return <Navigate to="/" />;
  }

  const filteredSubs = filter === 'all'
    ? subscriptions
    : filter === 'ghost'
      ? subscriptions.filter(s => s.isGhost)
      : subscriptions.filter(s => !s.isGhost);

  const exportCSV = () => {
    const header = 'Merchant,Amount (₦),Status,Reason\n';
    const rows = subscriptions.map(s =>
      `"${s.merchant}",${s.amount.toFixed(2)},${s.isGhost ? 'Ghost' : 'Active'},"${s.isGhost ? s.ghostReason : s.category || ''}"`
    ).join('\n');

    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ghost-subscriptions-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="container" style={{ paddingTop: '40px', paddingBottom: '80px' }}>
      <header style={{ marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', marginBottom: '8px', fontSize: '0.9rem', textDecoration: 'none' }}>
            <ArrowLeft size={16} /> Back to Upload
          </Link>
          <h1 className="text-gradient" style={{ margin: 0, marginTop: '8px' }}>Dashboard</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          {isDemo && <span className="badge badge-active" style={{ marginRight: '4px' }}>Demo Data</span>}
          <span className="text-secondary" style={{ fontSize: '0.9rem' }}>
            {rawTransactions.length} Transactions
          </span>
          <button
            id="export-btn"
            className="btn btn-secondary"
            onClick={exportCSV}
            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
          >
            <Download size={15} /> Export
          </button>
        </div>
      </header>

      <div className="animate-fade-in delay-100">
        <DashboardStats
          totalSpend={stats.totalSpend}
          ghostSpend={stats.ghostSpend}
          totalGhosts={stats.ghostCount}
        />

        {!ghostDismissed && (
          <GhostAlertCard ghost={topGhost} onDismiss={() => setGhostDismissed(true)} />
        )}

        {/* Filter bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            <Filter size={15} /> Filter:
          </div>
          {FILTERS.map(f => (
            <button
              key={f.key}
              id={`filter-${f.key}`}
              onClick={() => setFilter(f.key)}
              className={`btn ${filter === f.key ? 'btn-primary' : 'btn-secondary'}`}
              style={{ padding: '6px 16px', fontSize: '0.8rem' }}
            >
              {f.label}
              {f.key === 'ghost' && stats.ghostCount > 0 && (
                <span style={{
                  marginLeft: '6px',
                  background: filter === f.key ? 'rgba(255,255,255,0.25)' : 'rgba(255,42,95,0.15)',
                  color: filter === f.key ? '#fff' : 'var(--accent-red)',
                  padding: '1px 7px',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.75rem',
                  fontWeight: 700,
                }}>
                  {stats.ghostCount}
                </span>
              )}
            </button>
          ))}
        </div>

        {filteredSubs.length > 0 ? (
          <SubscriptionList subscriptions={filteredSubs} total={subscriptions.length} />
        ) : (
          <div className="card glass-panel" style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>
            {filter !== 'all'
              ? `No ${filter === 'ghost' ? 'ghost' : 'active'} subscriptions found.`
              : 'No recurring subscriptions could be identified from the uploaded data. This might mean the CSV format is not standard.'}
          </div>
        )}
      </div>
    </div>
  );
}
