import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, DollarSign, Target, FileText, RefreshCw, Zap } from 'lucide-react';
import AnimatedNumber from './components/AnimatedNumber';
import RiskGauge from './components/RiskGauge';
import { ProjectionChart, ComparisonChart, BreakEvenChart } from './components/Charts';
import FounderPanel from './components/FounderPanel';
import GrowthSimulator from './components/GrowthSimulator';
import BurnRatePanel from './components/BurnRatePanel';
import StrategicEngine from './components/StrategicEngine';
import PitchGenerator from './components/PitchGenerator';
import CursorSpotlight from './components/CursorSpotlight';
import {
  calculateMetrics, getScoreColor, getScoreLabel, generateInsights, formatCurrency,
  calculateFounderScore, calculateAttractivenessScore, generateElevatorPitch,
} from './utils/calculations';
import { exportToPDF } from './utils/pdfExport';

const INITIAL_FORM = {
  startupName: '',
  investment: '',
  monthlyExpenses: '',
  monthlyRevenue: '',
  marketSize: 'medium',
  competition: 'medium',
};

const INITIAL_FOUNDER = { experience: 5, teamSize: 3, confidence: 7 };

const MARKET_OPTIONS = [
  { value: 'small', label: 'Small – Local / Niche' },
  { value: 'medium', label: 'Medium – Regional / Growing' },
  { value: 'large', label: 'Large – National / Global' },
];

const COMPETITION_OPTIONS = [
  { value: 'low', label: 'Low – Few competitors' },
  { value: 'medium', label: 'Medium – Competitive market' },
  { value: 'high', label: 'High – Saturated market' },
];

function ScoreRing({ score }) {
  const color = getScoreColor(score);
  const r = 80;
  const cx = 100, cy = 100;
  const circumference = 2 * Math.PI * r;
  const dash = (score / 100) * circumference;

  return (
    <div className="hero-score-ring" style={{ width: 200, height: 200 }}>
      <svg width="200" height="200" viewBox="0 0 200 200">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="12" />
        <circle
          cx={cx} cy={cy} r={r}
          fill="none"
          stroke="url(#scoreGrad)"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - dash}
          style={{ transition: 'stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)', transform: 'rotate(-90deg)', transformOrigin: '100px 100px' }}
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#14b8a6" />
            <stop offset="50%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
      </svg>
      <div className="hero-score-center">
        <div className="hero-score-number" style={{ color }}>
          <AnimatedNumber value={score} duration={1200} />
        </div>
        <div className="hero-score-label">/ 100 Score</div>
      </div>
      <div className="score-glow-ring" />
    </div>
  );
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.5, ease: [0.4, 0, 0.2, 1] },
  }),
};

export default function App() {
  const [isDark, setIsDark] = useState(true);
  const [form, setForm] = useState(INITIAL_FORM);
  const [founderData, setFounderData] = useState(INITIAL_FOUNDER);
  const [growthMode, setGrowthMode] = useState('realistic');
  const [metrics, setMetrics] = useState(null);
  const [history, setHistory] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [activeData, setActiveData] = useState(null);
  const [hasEvaluated, setHasEvaluated] = useState(false);
  const [insights, setInsights] = useState(null);
  const [scenario, setScenario] = useState(null);
  const [updatedKey, setUpdatedKey] = useState(0);
  const [activeTab, setActiveTab] = useState('dashboard'); // dashboard | founder | pitch

  useEffect(() => {
    document.body.classList.toggle('light-mode', !isDark);
  }, [isDark]);

  // Re-evaluate when growth mode changes (if already evaluated)
  useEffect(() => {
    if (metrics && activeData) {
      const newMetrics = calculateMetrics(activeData, growthMode);
      setMetrics(newMetrics);
      setInsights(generateInsights({ ...activeData, ...newMetrics }));
      setUpdatedKey(k => k + 1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [growthMode]);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleFounderChange = (e) => {
    const { name, value } = e.target;
    setFounderData(prev => ({ ...prev, [name]: parseInt(value) }));
  };

  const founderScore = calculateFounderScore(founderData);

  const evaluate = () => {
    const data = {
      investment: parseFloat(form.investment) || 0,
      monthlyExpenses: parseFloat(form.monthlyExpenses) || 0,
      monthlyRevenue: parseFloat(form.monthlyRevenue) || 0,
      marketSize: form.marketSize,
      competition: form.competition,
    };
    if (!data.investment || !data.monthlyExpenses || !data.monthlyRevenue) return;

    setIsLoading(true);
    setTimeout(() => {
      const newMetrics = calculateMetrics(data, growthMode);
      if (metrics) setHistory({ prev: metrics, curr: newMetrics });
      setMetrics(newMetrics);
      setActiveData(data);
      setScenario(null);
      setInsights(generateInsights({ ...data, ...newMetrics }));
      setHasEvaluated(true);
      setIsLoading(false);
      setUpdatedKey(k => k + 1);
    }, 800);
  };

  const applyScenario = (type) => {
    if (!activeData) return;
    let newData = { ...activeData };

    if (type === 'rev-down') { newData.monthlyRevenue = Math.round(activeData.monthlyRevenue * 0.8); setScenario('Revenue −20%'); }
    else if (type === 'exp-up') { newData.monthlyExpenses = Math.round(activeData.monthlyExpenses * 1.2); setScenario('Expenses +20%'); }
    else if (type === 'optimistic') {
      newData.monthlyRevenue = Math.round(activeData.monthlyRevenue * 1.2);
      newData.monthlyExpenses = Math.round(activeData.monthlyExpenses * 0.9);
      setScenario('Optimistic');
    } else if (type === 'reset') { newData = { ...activeData }; setScenario(null); }

    const newMetrics = calculateMetrics(newData, growthMode);
    setMetrics(newMetrics);
    setInsights(generateInsights({ ...newData, ...newMetrics }));
    setUpdatedKey(k => k + 1);
  };

  const handleExport = async () => {
    if (!metrics || !activeData) return;
    setIsExporting(true);
    try { await exportToPDF(activeData, metrics, form.startupName); }
    catch (e) { console.error('PDF export failed:', e); }
    setIsExporting(false);
  };

  const attractivenessScore = metrics
    ? calculateAttractivenessScore({ roi: metrics.roi, marketSize: form.marketSize, founderScore, riskIndex: metrics.riskIndex })
    : 0;

  const pitchData = metrics ? {
    startupName: form.startupName,
    investment: parseFloat(form.investment) || 0,
    monthlyRevenue: activeData?.monthlyRevenue || 0,
    monthlyExpenses: activeData?.monthlyExpenses || 0,
    marketSize: form.marketSize,
    competition: form.competition,
    founderScore,
    roi: metrics.roi,
    feasibilityScore: metrics.feasibilityScore,
    breakEvenMonths: metrics.breakEvenMonths,
    attractivenessScore,
  } : null;

  const scoreInfo = metrics ? getScoreLabel(metrics.feasibilityScore) : null;
  const displayScore = metrics ? metrics.feasibilityScore : 0;

  const metricCards = metrics ? [
    {
      icon: '💰', label: 'Monthly Profit',
      value: <AnimatedNumber value={metrics.monthlyProfit} prefix="$" duration={1000} />,
      color: metrics.monthlyProfit >= 0 ? 'var(--accent-green)' : 'var(--accent-red)',
      bg: metrics.monthlyProfit >= 0 ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)',
      trend: metrics.monthlyProfit >= 0 ? '▲ Positive' : '▼ Loss',
      trendClass: metrics.monthlyProfit >= 0 ? 'up' : 'down',
      sub: `Annual: ${formatCurrency(metrics.annualProfit)}`,
    },
    {
      icon: '📅', label: 'Break-Even',
      value: metrics.breakEvenMonths === Infinity ? '∞ N/A' : <AnimatedNumber value={metrics.breakEvenMonths} suffix=" mo" duration={1000} />,
      color: metrics.breakEvenMonths <= 12 ? 'var(--accent-teal)' : metrics.breakEvenMonths <= 24 ? 'var(--accent-orange)' : 'var(--accent-red)',
      bg: 'rgba(59,130,246,0.1)',
      trend: metrics.breakEvenMonths <= 12 ? '✓ Fast' : metrics.breakEvenMonths <= 24 ? '~ Moderate' : '! Slow',
      trendClass: metrics.breakEvenMonths <= 12 ? 'up' : metrics.breakEvenMonths <= 24 ? 'neutral' : 'down',
      sub: 'Until profitability',
    },
    {
      icon: '📈', label: 'Annual ROI',
      value: <AnimatedNumber value={metrics.roi} suffix="%" decimals={1} duration={1000} />,
      color: metrics.roi > 50 ? 'var(--accent-green)' : metrics.roi > 20 ? 'var(--accent-teal)' : metrics.roi > 0 ? 'var(--accent-orange)' : 'var(--accent-red)',
      bg: 'rgba(99,102,241,0.1)',
      trend: metrics.roi > 30 ? '▲ Strong' : metrics.roi > 0 ? '~ Marginal' : '▼ Negative',
      trendClass: metrics.roi > 30 ? 'up' : metrics.roi > 0 ? 'neutral' : 'down',
      sub: `On ${formatCurrency(parseFloat(form.investment) || 0)} invested`,
    },
    {
      icon: '⭐', label: 'Investor Score',
      value: <AnimatedNumber value={attractivenessScore} suffix="/100" duration={1000} />,
      color: attractivenessScore >= 70 ? 'var(--accent-green)' : attractivenessScore >= 50 ? 'var(--accent-teal)' : 'var(--accent-orange)',
      bg: 'rgba(20,184,166,0.1)',
      trend: attractivenessScore >= 70 ? '🔥 Hot' : attractivenessScore >= 50 ? '⭐ Good' : '👍 Fair',
      trendClass: attractivenessScore >= 60 ? 'up' : 'neutral',
      sub: 'Investor attractiveness',
    },
    {
      icon: '⚡', label: 'Feasibility',
      value: <AnimatedNumber value={metrics.feasibilityScore} suffix="/100" duration={1000} />,
      color: getScoreColor(metrics.feasibilityScore),
      bg: `${getScoreColor(metrics.feasibilityScore)}18`,
      trend: scoreInfo ? scoreInfo.label : '',
      trendClass: metrics.feasibilityScore >= 55 ? 'up' : metrics.feasibilityScore >= 35 ? 'neutral' : 'down',
      sub: 'Overall viability',
    },
    {
      icon: '🧠', label: 'Founder Strength',
      value: <AnimatedNumber value={founderScore} suffix="/100" duration={1000} />,
      color: founderScore >= 70 ? 'var(--accent-green)' : founderScore >= 50 ? 'var(--accent-teal)' : 'var(--accent-orange)',
      bg: 'rgba(99,102,241,0.1)',
      trend: founderScore >= 70 ? '🏆 Elite' : founderScore >= 50 ? '🚀 Strong' : '📈 Growing',
      trendClass: founderScore >= 60 ? 'up' : 'neutral',
      sub: 'Execution strength',
    },
  ] : [];

  // Navigation tabs
  const tabs = [
    { id: 'dashboard', label: '📊 Dashboard', show: true },
    { id: 'founder', label: '🧠 Founder Layer', show: true },
    { id: 'strategy', label: '⚙️ Strategy', show: !!metrics },
    { id: 'pitch', label: '🎙 Pitch', show: !!metrics },
  ];

  return (
    <div className={`app-container ${isDark ? '' : 'light-mode'}`}>
      {/* ─── ANNOUNCEMENT BANNER ─── */}
      <motion.div
        className="announcement-bar"
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
      >
        <div className="announcement-inner">
          <span className="announcement-badge">🔥 NEW</span>
          <span className="announcement-text">
            The only platform that combines <strong>Founder Intelligence</strong>, <strong>AI-Driven Projections</strong> &amp; <strong>Investor-Grade Scoring</strong> — built for founders who raise millions.
          </span>
          <span className="announcement-cta">Try it free →</span>
        </div>
      </motion.div>
      {/* Mesh gradient background */}
      <div className="mesh-bg" />

      {/* Background orbs */}
      <div className="app-bg">
        <div className="bg-orb bg-orb-1" />
        <div className="bg-orb bg-orb-2" />
        <div className="bg-orb bg-orb-3" />
      </div>

      {/* Custom cursor */}
      <CursorSpotlight />

      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-logo">
          <div className="logo-icon">🚀</div>
          <div>
            <div className="logo-text">StartupScope</div>
            <div className="logo-badge">Investor Demo Platform</div>
          </div>
        </div>

        {/* Tab Nav */}
        <div style={{ display: 'flex', gap: 4 }}>
          {tabs.filter(t => t.show).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '8px 14px',
                background: activeTab === tab.id ? 'rgba(20,184,166,0.15)' : 'transparent',
                border: `1px solid ${activeTab === tab.id ? 'rgba(20,184,166,0.4)' : 'transparent'}`,
                borderRadius: 8,
                color: activeTab === tab.id ? 'var(--accent-teal)' : 'var(--text-muted)',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s',
                whiteSpace: 'nowrap',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="nav-actions">
          <button
            className={`theme-toggle ${!isDark ? 'light' : ''}`}
            onClick={() => setIsDark(d => !d)}
            title="Toggle theme"
          >
            <div className="toggle-thumb">{isDark ? '🌙' : '☀️'}</div>
          </button>
          {metrics && (
            <button className="btn-export" onClick={handleExport} disabled={isExporting}>
              <FileText size={14} />
              {isExporting ? 'Exporting…' : 'Export PDF'}
            </button>
          )}
        </div>
      </nav>

      <div className="main-content">
        {/* ─── HERO ─────────────────────────────────────────────── */}
        <div className="hero-section">
          {/* Announcement badge */}
          <div className="hero-eyebrow hero-anim-1">
            <div className="pulse-dot" />
            Investor Demo Platform · v2.0
          </div>

          {/* Main headline */}
          <h1 className="hero-title hero-anim-2">
            Know If Your Startup{' '}
            <span className="hero-title-gradient">Will Succeed</span>
            <br />
            <span style={{ fontSize: '0.6em', fontWeight: 400, color: 'var(--text-secondary)', letterSpacing: 1 }}>
              Before You Spend a Single Dollar.
            </span>
          </h1>

          {/* Power quote */}
          <p className="hero-power-quote hero-anim-3">
            &ldquo;Investors don&rsquo;t fund ideas. They fund data, execution, and conviction.&rdquo;
          </p>

          {/* Subtitle */}
          <p className="hero-subtitle hero-anim-4">
            Enter your numbers. Get an <strong style={{ color: 'var(--accent-teal)' }}>investor-grade feasibility score</strong>, growth projections,
            burn rate, strategic insights, and a pitch — in under 60 seconds.
          </p>

          {/* Score Ring */}
          <motion.div
            className="hero-score-container hero-anim-5"
            initial={{ scale: 0.85 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.4, duration: 0.7, type: 'spring', stiffness: 200, damping: 20 }}
          >
            <ScoreRing score={displayScore} />
            {metrics && (
              <div style={{ marginTop: 8 }}>
                <div className={`roi-badge ${scoreInfo?.class || 'neutral'}`}>
                  {displayScore >= 55 ? '✓' : displayScore >= 35 ? '~' : '!'}&nbsp;{scoreInfo?.label} Feasibility
                </div>
              </div>
            )}
            {!metrics && (
              <div style={{ marginTop: 12, color: 'var(--text-muted)', fontSize: 13, letterSpacing: '0.5px' }}>
                ↓ Fill in details below and hit Evaluate
              </div>
            )}
          </motion.div>

          {/* Stats strip */}
          <div className="hero-stats-strip hero-anim-6">
            {[
              { val: '6', label: 'Core Metrics', icon: '📊' },
              { val: '3', label: 'Growth Scenarios', icon: '📡' },
              { val: '∞', label: 'Simulations', icon: '⚡' },
              { val: '1', label: 'Pitch Generated', icon: '🎙' },
            ].map((stat) => (
              <div key={stat.label} className="hero-stat">
                <span className="hero-stat-icon">{stat.icon}</span>
                <span className="hero-stat-val">{stat.val}</span>
                <span className="hero-stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>


        {/* ─── DASHBOARD TAB ───────────────────────────────────── */}
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>

              {/* Growth Simulator (always visible) */}
              <motion.div custom={0} variants={cardVariants} initial="hidden" animate="visible">
                <GrowthSimulator value={growthMode} onChange={setGrowthMode} />
              </motion.div>

              {/* Input Form */}
              <motion.div custom={1} variants={cardVariants} initial="hidden" animate="visible">
                <div className="glass-card form-section">
                  <div className="card-content">
                    <h2 className="section-title">
                      <div className="section-title-icon">📋</div>
                      Startup Details
                    </h2>
                    <p className="section-subtitle">Core business data drives all calculations and projections</p>

                    <div className="form-grid">
                      <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                        <label className="form-label"><span className="label-icon">🏢</span> Startup Name</label>
                        <input type="text" name="startupName" className="form-input" placeholder="e.g. TechVenture AI" value={form.startupName} onChange={handleInput} />
                      </div>
                      <div className="form-group">
                        <label className="form-label"><span className="label-icon">💼</span> Initial Investment ($)</label>
                        <input type="number" name="investment" className="form-input" placeholder="e.g. 50000" value={form.investment} onChange={handleInput} min={0} />
                      </div>
                      <div className="form-group">
                        <label className="form-label"><span className="label-icon">💸</span> Monthly Expenses ($)</label>
                        <input type="number" name="monthlyExpenses" className="form-input" placeholder="e.g. 8000" value={form.monthlyExpenses} onChange={handleInput} min={0} />
                      </div>
                      <div className="form-group">
                        <label className="form-label"><span className="label-icon">📊</span> Expected Monthly Revenue ($)</label>
                        <input type="number" name="monthlyRevenue" className="form-input" placeholder="e.g. 12000" value={form.monthlyRevenue} onChange={handleInput} min={0} />
                      </div>
                      <div className="form-group">
                        <label className="form-label"><span className="label-icon">🌍</span> Market Size</label>
                        <div className="select-wrapper">
                          <select name="marketSize" className="form-select" value={form.marketSize} onChange={handleInput}>
                            {MARKET_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label"><span className="label-icon">⚔️</span> Competition Level</label>
                        <div className="select-wrapper">
                          <select name="competition" className="form-select" value={form.competition} onChange={handleInput}>
                            {COMPETITION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    <button
                      className="btn-primary"
                      onClick={evaluate}
                      disabled={isLoading || !form.investment || !form.monthlyExpenses || !form.monthlyRevenue}
                    >
                      <span>
                        {isLoading ? <><div className="btn-loader" /> Analyzing…</> : <><Zap size={18} /> {hasEvaluated ? 'Re-Evaluate' : 'Evaluate Startup'}</>}
                      </span>
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* Results */}
              <AnimatePresence>
                {metrics && (
                  <>
                    {/* Scenario bar */}
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                      <div className="action-bar">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-secondary)' }}>Scenario Simulation</span>
                          {scenario && (
                            <span style={{ fontSize: 11, padding: '3px 10px', background: 'rgba(99,102,241,0.15)', color: 'var(--accent-purple)', borderRadius: 100, fontWeight: 700 }}>
                              Active: {scenario}
                            </span>
                          )}
                        </div>
                        <div className="action-bar-left">
                          <button className="btn-secondary" onClick={() => applyScenario('rev-down')}><TrendingDown size={13} style={{ display: 'inline', marginRight: 5 }} />Revenue −20%</button>
                          <button className="btn-secondary" onClick={() => applyScenario('exp-up')}><TrendingUp size={13} style={{ display: 'inline', marginRight: 5 }} />Expenses +20%</button>
                          <button className="btn-secondary" onClick={() => applyScenario('optimistic')}>✨ Optimistic</button>
                          {scenario && <button className="btn-secondary btn-danger" onClick={() => applyScenario('reset')}><RefreshCw size={12} style={{ display: 'inline', marginRight: 5 }} />Reset</button>}
                        </div>
                      </div>
                    </motion.div>

                    {/* Metric Cards – 6 metrics now */}
                    <div className="metrics-grid" key={updatedKey} style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))' }}>
                      {metricCards.map((card, i) => (
                        <motion.div
                          key={card.label}
                          custom={i}
                          variants={cardVariants}
                          initial="hidden"
                          animate="visible"
                          className="glass-card metric-card card-wrapper metric-updated"
                        >
                          <div className="metric-card-top">
                            <div className="metric-icon" style={{ background: card.bg }}>{card.icon}</div>
                            <span className={`metric-trend ${card.trendClass}`}>{card.trend}</span>
                          </div>
                          <div className="metric-value" style={{ color: card.color }}>{card.value}</div>
                          <div className="metric-label">{card.label}</div>
                          <div className="metric-sub">{card.sub}</div>
                        </motion.div>
                      ))}
                    </div>

                    {/* Burn Rate + Attractiveness */}
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                      <BurnRatePanel
                        investment={activeData.investment}
                        monthlyExpenses={activeData.monthlyExpenses}
                        monthlyRevenue={activeData.monthlyRevenue}
                        attractivenessScore={attractivenessScore}
                      />
                    </motion.div>

                    {/* Charts Row */}
                    <motion.div className="charts-grid" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                      <div className="glass-card chart-card">
                        <div className="chart-header">
                          <div className="chart-title">📈 12-Month Projection</div>
                          <span className="chart-badge">{growthMode.charAt(0).toUpperCase() + growthMode.slice(1)}</span>
                        </div>
                        <div className="chart-area"><ProjectionChart projections={metrics.projections} /></div>
                      </div>
                      <div className="glass-card chart-card" style={{ display: 'flex', flexDirection: 'column' }}>
                        <div className="chart-header">
                          <div className="chart-title">⚡ Risk Meter</div>
                          <span className="chart-badge">{metrics.riskIndex}/100</span>
                        </div>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                          <RiskGauge value={metrics.riskIndex} />
                        </div>
                      </div>
                    </motion.div>

                    {/* Comparison Charts */}
                    <motion.div className="charts-grid" style={{ gridTemplateColumns: '1fr 1fr' }} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
                      <div className="glass-card chart-card">
                        <div className="chart-header"><div className="chart-title">📊 Quarterly Revenue vs Expenses</div></div>
                        <div className="chart-area"><ComparisonChart projections={metrics.projections} /></div>
                      </div>
                      <div className="glass-card chart-card">
                        <div className="chart-header">
                          <div className="chart-title">⏱ Break-Even Timeline</div>
                          <span className="chart-badge">{metrics.breakEvenMonths === Infinity ? '∞' : `Month ${metrics.breakEvenMonths}`}</span>
                        </div>
                        <div className="chart-area"><BreakEvenChart projections={metrics.projections} breakEvenMonths={metrics.breakEvenMonths} /></div>
                      </div>
                    </motion.div>

                    {/* Smart Insights */}
                    {insights && (
                      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                        <h2 className="section-title" style={{ marginBottom: 8 }}>
                          <div className="section-title-icon">🧠</div>Smart Insights
                        </h2>
                        <p className="section-subtitle">Auto-generated business analysis</p>
                        <div className="insights-grid">
                          {insights.strengths.map((text, i) => (
                            <div key={`s${i}`} className="glass-card insight-card strength">
                              <div className="insight-header"><span className="insight-icon">✅</span><span className="insight-type strength">Strength {i + 1}</span></div>
                              <p className="insight-text">{text}</p>
                            </div>
                          ))}
                          {insights.weaknesses.map((text, i) => (
                            <div key={`w${i}`} className="glass-card insight-card weakness">
                              <div className="insight-header"><span className="insight-icon">⚠️</span><span className="insight-type weakness">Weakness {i + 1}</span></div>
                              <p className="insight-text">{text}</p>
                            </div>
                          ))}
                          {insights.suggestions.map((text, i) => (
                            <div key={`sg${i}`} className="glass-card insight-card suggestion">
                              <div className="insight-header"><span className="insight-icon">💡</span><span className="insight-type suggestion">Suggestion {i + 1}</span></div>
                              <p className="insight-text">{text}</p>
                            </div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* History */}
                    {history && (
                      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                        <div className="glass-card" style={{ marginBottom: 32 }}>
                          <div className="card-content">
                            <h2 className="section-title" style={{ marginBottom: 16 }}>
                              <div className="section-title-icon">📋</div>History Comparison
                            </h2>
                            <div className="history-grid">
                              {[
                                { label: 'Feasibility Score', prev: history.prev.feasibilityScore, curr: history.curr.feasibilityScore, suffix: '/100', higherBetter: true },
                                { label: 'Annual ROI', prev: Math.round(history.prev.roi), curr: Math.round(history.curr.roi), suffix: '%', higherBetter: true },
                                { label: 'Monthly Profit', prev: Math.round(history.prev.monthlyProfit / 1000), curr: Math.round(history.curr.monthlyProfit / 1000), suffix: 'K', prefix: '$', higherBetter: true },
                                { label: 'Break-Even', prev: history.prev.breakEvenMonths === Infinity ? '∞' : history.prev.breakEvenMonths, curr: history.curr.breakEvenMonths === Infinity ? '∞' : history.curr.breakEvenMonths, suffix: ' mo', higherBetter: false },
                                { label: 'Risk Index', prev: history.prev.riskIndex, curr: history.curr.riskIndex, suffix: '/100', higherBetter: false },
                              ].map(item => {
                                const prevNum = typeof item.prev === 'number' ? item.prev : 0;
                                const currNum = typeof item.curr === 'number' ? item.curr : 0;
                                const pct = prevNum !== 0 ? ((currNum - prevNum) / Math.abs(prevNum)) * 100 : 0;
                                const improved = item.higherBetter ? pct > 0 : pct < 0;
                                return (
                                  <div key={item.label} className="glass-card history-metric">
                                    <div className="history-label">{item.label}</div>
                                    <div className="history-comparison">
                                      <span className="history-value prev">{item.prefix || ''}{item.prev}{item.suffix}</span>
                                      <span className="history-arrow">→</span>
                                      <span className="history-value curr">{item.prefix || ''}{item.curr}{item.suffix}</span>
                                    </div>
                                    {pct !== 0 && (
                                      <div className={`history-change ${improved ? 'positive' : 'negative'}`}>
                                        {improved ? '▲' : '▼'} {Math.abs(pct).toFixed(1)}%
                                      </div>
                                    )}
                                    {pct === 0 && <div className="history-change" style={{ background: 'rgba(100,116,139,0.1)', color: 'var(--text-muted)' }}>No change</div>}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </>
                )}
              </AnimatePresence>

              {/* Empty state */}
              {!metrics && !isLoading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
                  <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
                    <div style={{ fontSize: 64, marginBottom: 20 }}>🚀</div>
                    <div style={{ fontSize: 20, fontWeight: 700, fontFamily: "'Space Grotesk', sans-serif", marginBottom: 8 }}>Ready to Evaluate Your Startup</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.8, maxWidth: 500, margin: '0 auto' }}>
                      Fill in your startup details above and click <strong style={{ color: 'var(--accent-teal)' }}>Evaluate Startup</strong> to get a comprehensive investor-grade analysis.
                    </div>
                    <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginTop: 32, flexWrap: 'wrap' }}>
                      {['📊 12-Month Projections', '⚡ Risk Analysis', '🧠 AI Insights', '🎙 Pitch Generator', '🔥 Burn Rate', '⚙️ Strategic Engine'].map(feat => (
                        <div key={feat} style={{ fontSize: 13, color: 'var(--accent-teal)', fontWeight: 600 }}>{feat}</div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* ─── FOUNDER TAB ─────────────────────────────────────── */}
          {activeTab === 'founder' && (
            <motion.div key="founder" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <FounderPanel
                founderData={founderData}
                onChange={handleFounderChange}
                founderScore={founderScore}
              />
              <div className="glass-card" style={{ marginBottom: 32 }}>
                <div className="card-content">
                  <h2 className="section-title">
                    <div className="section-title-icon">📡</div>How Founder Score Impacts Your Business
                  </h2>
                  <p className="section-subtitle">Your execution score directly affects the Investor Attractiveness calculation (25% weight) and strategic insights</p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 }}>
                    {[
                      { title: 'Investor Attractiveness', val: attractivenessScore > 0 ? `${attractivenessScore}/100` : 'Evaluate first', color: 'var(--accent-teal)' },
                      { title: 'Execution Tier', val: founderScore >= 80 ? '🏆 Elite' : founderScore >= 60 ? '🚀 Experienced' : founderScore >= 40 ? '📈 Early' : '🌱 First-Timer', color: 'var(--accent-blue)' },
                      { title: 'Founder Score Weight', val: '25% of Investor Score', color: 'var(--accent-purple)' },
                    ].map(item => (
                      <div key={item.title} className="glass-card" style={{ padding: 20 }}>
                        <div style={{ fontSize: 20, fontWeight: 800, fontFamily: "'Space Grotesk', sans-serif", color: item.color }}>{item.val}</div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, textTransform: 'uppercase', letterSpacing: '0.8px', fontWeight: 600 }}>{item.title}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ─── STRATEGY TAB ──────────────────────────────────────── */}
          {activeTab === 'strategy' && metrics && (
            <motion.div key="strategy" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <StrategicEngine formData={form} founderScore={founderScore} growthMode={growthMode} />
            </motion.div>
          )}

          {/* ─── PITCH TAB ───────────────────────────────────────── */}
          {activeTab === 'pitch' && metrics && pitchData && (
            <motion.div key="pitch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
              <PitchGenerator pitchData={pitchData} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <footer className="footer">
        <span>StartupScope™</span> – Investor Demo Platform &nbsp;·&nbsp; Built for founders who think big
      </footer>
    </div>
  );
}
