import React, { useState, useEffect } from 'react';
import { Activity, Clock, Layers, TrendingDown, Terminal } from 'lucide-react';
import './index.css';

const StatCard = ({ icon: Icon, label, value, colorClass }) => (
  <div className="card">
    <div className="stat-item">
      <div className={`stat-icon ${colorClass}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  </div>
);

function App() {
  const [stats, setStats] = useState({
    step: 'Loading...',
    epoch: 'Epoch 1/?',
    progress: 0,
    batch: '0/0',
    elapsed: '00:00',
    eta: '--:--',
    speed: '0',
    loss: 0,
    rawLog: ''
  });

  useEffect(() => {
    const fetchStats = () => {
      fetch('http://localhost:3001/api/stats')
        .then(res => res.json())
        .then(data => {
          if (data.error) {
            console.warn("Server reporting error:", data.error);
          } else {
            setStats(data);
          }
        })
        .catch(err => console.error("Failed to connect to stats server", err));
    };

    fetchStats();
    const interval = setInterval(fetchStats, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="dashboard-container">
      {/* Header */}
      <header className="header">
        <div>
          <h1 className="title">
            TruthLens <span>AI</span>
          </h1>
          <div className="status-badge">
            <span className="pulse-dot"></span>
            Live Training Intelligence
          </div>
        </div>
        <div style={{
          background: 'rgba(59, 130, 246, 0.1)',
          color: '#60a5fa',
          padding: '0.5rem 1rem',
          borderRadius: '99px',
          border: '1px solid rgba(59, 130, 246, 0.2)',
          fontSize: '0.875rem',
          fontWeight: '600'
        }}>
          {stats.step}
        </div>
      </header>

      {/* Progress Section */}
      <div className="card progress-section">
        <div className="progress-header">
          <div>
            <p className="progress-label">Phase Status</p>
            <h2 className="progress-value">{stats.epoch}</h2>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p className="progress-label">Completion</p>
            <h2 className="progress-value" style={{ color: '#60a5fa' }}>{stats.progress}%</h2>
          </div>
        </div>
        <div className="progress-bar-bg">
          <div 
            className="progress-bar-fill"
            style={{ width: `${stats.progress}%` }}
          ></div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard icon={Activity} label="Current Batch" value={stats.batch} colorClass="icon-blue" />
        <StatCard icon={TrendingDown} label="Current Loss" value={stats.loss.toFixed(4)} colorClass="icon-red" />
        <StatCard icon={Clock} label="Estimated Time" value={stats.eta} colorClass="icon-purple" />
        <StatCard icon={Layers} label="Iteration Speed" value={`${stats.speed}s/it`} colorClass="icon-green" />
      </div>

      {/* Console / Logs */}
      <div className="card log-card">
        <div className="log-header">
          <div className="log-title">
            <Terminal size={16} />
            Training Stream
          </div>
          <div style={{ fontSize: '0.75rem', color: '#6b7280', fontStyle: 'italic' }}>
            Streaming from ml/training_log.txt
          </div>
        </div>
        <div className="log-content">
          {stats.rawLog ? stats.rawLog.split('\n').filter(l => l.trim()).map((line, i) => (
            <div key={i} className="log-line">
              <span className="log-num">{i + 1}</span>
              <span>{line}</span>
            </div>
          )) : (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#4b5563' }}>
              Waiting for training initialization...
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <footer className="footer">
        <div>Architecture: XLM-RoBERTa</div>
        <div>Device: CPU Optimized</div>
        <div>Mode: Sequential Multi-Lingual</div>
      </footer>
    </div>
  );
}

export default App;
