import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateStrategicInsights, generateComparison, formatCurrency } from '../utils/calculations';

export default function StrategicEngine({ formData, founderScore, growthMode }) {
    const [showComparison, setShowComparison] = useState(false);
    const [compData, setCompData] = useState({
        investment: Math.round((parseFloat(formData.investment) || 50000) * 0.8),
        monthlyExpenses: Math.round((parseFloat(formData.monthlyExpenses) || 8000) * 0.85),
        monthlyRevenue: Math.round((parseFloat(formData.monthlyRevenue) || 12000) * 1.2),
        marketSize: 'large',
        competition: 'low',
    });

    const baseData = {
        investment: parseFloat(formData.investment) || 0,
        monthlyExpenses: parseFloat(formData.monthlyExpenses) || 0,
        monthlyRevenue: parseFloat(formData.monthlyRevenue) || 0,
        marketSize: formData.marketSize,
        competition: formData.competition,
    };

    const insights = generateStrategicInsights({ ...baseData, founderScore, growthMode });
    const comparison = showComparison ? generateComparison(baseData, compData, growthMode) : null;

    return (
        <div className="glass-card" style={{ marginBottom: 32 }}>
            <div className="card-content">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
                    <div>
                        <h2 className="section-title">
                            <div className="section-title-icon">⚙️</div>
                            Strategic Engine
                        </h2>
                        <p className="section-subtitle">Automated if-then scenario analysis + side-by-side comparison</p>
                    </div>
                    <button
                        className={`btn-secondary ${showComparison ? 'active' : ''}`}
                        onClick={() => setShowComparison(v => !v)}
                        style={showComparison ? { borderColor: 'var(--accent-teal)', color: 'var(--accent-teal)' } : {}}
                    >
                        {showComparison ? '← Hide Comparison' : '⚡ Side-by-Side Compare'}
                    </button>
                </div>

                {/* IF-THEN INSIGHTS */}
                <div className="strategic-insights-grid">
                    {insights.map((insight, i) => (
                        <motion.div
                            key={i}
                            className={`strategic-card glass-card ${insight.impact}`}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.08, duration: 0.4 }}
                        >
                            <div className="strategic-card-header">
                                <span className="strategic-icon">{insight.icon}</span>
                                <span className="strategic-condition">IF — {insight.condition}</span>
                            </div>
                            <div className="strategic-result">{insight.result}</div>
                            <div className="strategic-detail">{insight.detail}</div>
                            <div className={`strategic-impact-badge ${insight.impact}`}>
                                {insight.impact === 'positive' ? '▲ Positive Impact' : '▼ Negative Impact'}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* COMPARISON VIEW */}
                <AnimatePresence>
                    {showComparison && comparison && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <div className="comparison-section">
                                <div className="comparison-header">
                                    <div className="comparison-col-label">📊 Current Scenario</div>
                                    <div className="comparison-col-label" style={{ color: 'var(--accent-teal)' }}>🚀 Optimized Scenario</div>
                                </div>
                                {comparison.fields.map((field, i) => {
                                    const baseWins = field.higherBetter
                                        ? field.baseVal > field.compVal
                                        : field.baseVal < field.compVal;
                                    const compWins = !baseWins;
                                    return (
                                        <motion.div
                                            key={field.label}
                                            className="comparison-row"
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: i * 0.06 }}
                                        >
                                            <div className={`comparison-val ${baseWins ? 'winner' : 'loser'}`}>
                                                {field.format(field.baseVal)}
                                                {baseWins && <span className="winner-badge">✓</span>}
                                            </div>
                                            <div className="comparison-label">{field.label}</div>
                                            <div className={`comparison-val ${compWins ? 'winner' : 'loser'}`}>
                                                {field.format(field.compVal)}
                                                {compWins && <span className="winner-badge">✓</span>}
                                            </div>
                                        </motion.div>
                                    );
                                })}
                                <div className="comparison-verdict">
                                    <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Superior investment case: </span>
                                    <span style={{ color: 'var(--accent-teal)', fontWeight: 700 }}>
                                        {comparison.comp.feasibilityScore >= comparison.base.feasibilityScore
                                            ? '🚀 Optimized Scenario wins'
                                            : '📊 Current Scenario wins'}
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
}
