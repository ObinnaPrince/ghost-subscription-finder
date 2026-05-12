import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ghost, ShieldCheck, UploadCloud, FileSpreadsheet, Zap, Eye, BadgeCheck } from 'lucide-react';
import { parseCSV } from '../services/csvParser';
import { generateMockTransactions } from '../services/mockData';

export default function LandingPage() {
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();

  const processFile = useCallback(async (file) => {
    if (!file) return;
    if (!file.name.endsWith('.csv')) {
      setError('Please upload a CSV file.');
      return;
    }

    setParsing(true);
    setError(null);
    try {
      const transactions = await parseCSV(file);
      navigate('/dashboard', { state: { transactions, isDemo: false } });
    } catch (err) {
      setError(err.message || 'Failed to parse CSV file. Please ensure it has Amount and Description columns.');
      setParsing(false);
    }
  }, [navigate]);

  const handleFileUpload = (e) => {
    processFile(e.target.files[0]);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    processFile(file);
  };

  const handleDemo = () => {
    const transactions = generateMockTransactions();
    navigate('/dashboard', { state: { transactions, isDemo: true } });
  };

  const features = [
    {
      icon: <ShieldCheck size={22} color="var(--accent-green)" />,
      title: '100% Private',
      desc: 'All processing happens in your browser. Nothing is uploaded.',
    },
    {
      icon: <Zap size={22} color="var(--accent-cyan)" />,
      title: 'Smart Detection',
      desc: 'AI-powered heuristics identify forgotten and duplicate subscriptions.',
    },
    {
      icon: <Eye size={22} color="var(--accent-purple)" />,
      title: 'Naira-Native',
      desc: 'Built for Nigerian bank statements — GTBank, Access, Kuda & more.',
    },
  ];

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>

      {/* Main content */}
      <div className="container" style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px 24px' }}>
        <div style={{ maxWidth: '640px', width: '100%', textAlign: 'center' }}>

          {/* Hero card */}
          <div className="card glass-panel animate-slide-up" style={{ padding: '48px 40px', position: 'relative', overflow: 'hidden' }}>

            {/* Ambient glow */}
            <div style={{ position: 'absolute', top: '-50%', left: '-50%', width: '200%', height: '200%', background: 'radial-gradient(circle, rgba(34, 211, 238, 0.08) 0%, transparent 60%)', zIndex: 0, pointerEvents: 'none' }} />

            <div style={{ position: 'relative', zIndex: 1 }}>
              <div style={{ display: 'inline-block', padding: '16px', background: 'rgba(34, 211, 238, 0.1)', borderRadius: '50%', marginBottom: '24px' }}>
                <Ghost size={48} color="var(--accent-cyan)" />
              </div>

              <h1 className="text-gradient" style={{ fontSize: 'clamp(2rem, 5vw, 3rem)', marginBottom: '16px', lineHeight: 1.15 }}>
                Ghost Subscription Finder
              </h1>

              <p className="text-secondary" style={{ fontSize: '1.1rem', marginBottom: '32px', lineHeight: '1.7', maxWidth: '480px', margin: '0 auto 32px' }}>
                Track down forgotten subscriptions silently draining your account. Upload your bank statement — data never leaves your browser.
              </p>

              {/* Dropzone */}
              <div
                id="upload-dropzone"
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                style={{
                  width: '100%',
                  border: `2px dashed ${isDragging ? 'var(--accent-cyan)' : 'var(--border-highlight)'}`,
                  borderRadius: 'var(--radius-md)',
                  padding: '32px',
                  position: 'relative',
                  background: isDragging ? 'rgba(34, 211, 238, 0.05)' : 'rgba(255,255,255,0.02)',
                  transition: 'all var(--transition-normal)',
                  transform: isDragging ? 'scale(1.02)' : 'scale(1)',
                }}
              >
                <input
                  id="csv-file-input"
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                  disabled={parsing}
                />
                <UploadCloud
                  size={40}
                  style={{
                    marginBottom: '16px',
                    color: isDragging ? 'var(--accent-cyan)' : 'var(--text-muted)',
                    transition: 'color var(--transition-fast)',
                  }}
                />
                <div>
                  {parsing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <div className="loading-spinner" />
                      <span className="text-gradient-accent" style={{ fontWeight: 600 }}>Analyzing your transactions...</span>
                    </div>
                  ) : isDragging ? (
                    <span style={{ fontWeight: 600, color: 'var(--accent-cyan)' }}>Drop your file here</span>
                  ) : (
                    <>
                      <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>Click to upload</span>{' '}
                      <span className="text-secondary">or drag and drop</span><br />
                      <span className="text-muted" style={{ fontSize: '0.85rem', marginTop: '4px', display: 'inline-block' }}>
                        CSV files • Supports GTBank, Access, UBA, Kuda, Opay & more
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div id="upload-error" style={{ padding: '12px 16px', background: 'rgba(255,42,95,0.1)', color: 'var(--accent-red)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem', width: '100%', marginTop: '16px', textAlign: 'left' }}>
                  {error}
                </div>
              )}

              {/* Privacy badge */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '20px' }}>
                <ShieldCheck size={15} /> Data is processed locally — Zero server uploads
              </div>

              {/* Divider */}
              <div style={{ width: '100%', height: '1px', background: 'var(--border-subtle)', margin: '20px 0' }} />

              {/* Demo button */}
              <button
                id="demo-button"
                className="btn btn-secondary"
                onClick={handleDemo}
                disabled={parsing}
                style={{ width: '100%' }}
              >
                <FileSpreadsheet size={18} /> Try with Demo Data
              </button>
            </div>
          </div>

          {/* Feature cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '16px', marginTop: '32px' }}>
            {features.map((f, i) => (
              <div
                key={f.title}
                className={`card animate-slide-up delay-${(i + 1) * 100}`}
                style={{ padding: '20px 16px', textAlign: 'center' }}
              >
                <div style={{ marginBottom: '10px' }}>{f.icon}</div>
                <h3 style={{ fontSize: '0.95rem', marginBottom: '6px', fontWeight: 600 }}>{f.title}</h3>
                <p className="text-muted" style={{ fontSize: '0.8rem', lineHeight: '1.5', margin: 0 }}>{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer style={{ padding: '24px', textAlign: 'center', borderTop: '1px solid var(--border-subtle)' }}>
        <div className="container" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '8px 24px' }}>
          <span className="text-muted" style={{ fontSize: '0.8rem' }}>
            <BadgeCheck size={13} style={{ verticalAlign: '-2px', marginRight: '4px' }} />
            Ghost Subscription Finder v1.0
          </span>
          <span className="text-muted" style={{ fontSize: '0.8rem' }}>•</span>
          <span className="text-muted" style={{ fontSize: '0.8rem' }}>
            Your data stays on your device. Always.
          </span>
        </div>
      </footer>
    </div>
  );
}
