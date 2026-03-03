import { motion } from 'framer-motion';
import { calculateBurnData, getAttractivenessLabel, formatCurrency } from '../utils/calculations';
import AnimatedNumber from './AnimatedNumber';

export default function BurnRatePanel({ investment, monthlyExpenses, monthlyRevenue, attractivenessScore }) {
    const burn = calculateBurnData({ investment, monthlyExpenses, monthlyRevenue });
    const attrLabel = getAttractivenessLabel(attractivenessScore);

    const runwayColor = burn.dangerZone ? '#ef4444' : burn.warningZone ? '#f59e0b' : '#22c55e';
    const runwayPct = burn.runwayMonths === Infinity ? 100 : Math.min(100, (burn.runwayMonths / 24) * 100);

    return (
        <div className="glass-card" style={{ marginBottom: 32 }}>
            <div className="card-content">
                <h2 className="section-title">
                    <div className="section-title-icon">🔥</div>
                    Burn Rate & Investor Attractiveness
                </h2>
                <p className="section-subtitle">Survival runway visualization and normalized investor scoring</p>

                <div className="burn-grid">
                    {/* Burn Rate */}
                    <div className="burn-metric-card glass-card">
                        <div style={{ fontSize: 28, marginBottom: 8 }}>
                            {burn.isBurning ? '🔥' : '💚'}
                        </div>
                        <div className="burn-value" style={{ color: runwayColor }}>
                            {burn.isBurning ? formatCurrency(burn.burnRate) + '/mo' : 'Cash Positive'}
                        </div>
                        <div className="burn-label">Monthly Burn Rate</div>

                        {/* Runway bar */}
                        <div style={{ marginTop: 20 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6, fontWeight: 600 }}>
                                <span>Runway</span>
                                <span style={{ color: runwayColor }}>
                                    {burn.runwayMonths === Infinity ? '∞ months' : `${burn.runwayMonths} months`}
                                </span>
                            </div>
                            <div className="progress-bar-track" style={{ height: 10, borderRadius: 5 }}>
                                <motion.div
                                    className="progress-bar-fill"
                                    style={{ height: '100%', borderRadius: 5, background: `linear-gradient(90deg, ${runwayColor}, ${runwayColor}aa)`, boxShadow: `0 0 12px ${runwayColor}60` }}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${runwayPct}%` }}
                                    transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
                                />
                            </div>
                            {burn.dangerZone && (
                                <div className="burn-warning">⚠️ Critical — under 6 months runway</div>
                            )}
                            {burn.warningZone && (
                                <div className="burn-warning" style={{ color: '#f59e0b' }}>⚡ Caution — below 12 months runway</div>
                            )}
                            {!burn.dangerZone && !burn.warningZone && (
                                <div className="burn-warning" style={{ color: '#22c55e' }}>✓ Healthy runway detected</div>
                            )}
                        </div>

                        <div className="runway-months-grid">
                            {[3, 6, 12, 18, 24].map(m => (
                                <div
                                    key={m}
                                    className="runway-month-tick"
                                    style={{
                                        background: (burn.runwayMonths >= m || burn.runwayMonths === Infinity) ? `${runwayColor}25` : 'rgba(255,255,255,0.03)',
                                        border: `1px solid ${(burn.runwayMonths >= m || burn.runwayMonths === Infinity) ? runwayColor : 'var(--card-border)'}`,
                                        color: (burn.runwayMonths >= m || burn.runwayMonths === Infinity) ? runwayColor : 'var(--text-muted)',
                                    }}
                                >
                                    {m}mo
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Investor Attractiveness */}
                    <div className="burn-metric-card glass-card">
                        <div style={{ fontSize: 28, marginBottom: 8 }}>{attrLabel.icon}</div>
                        <div className="burn-value" style={{ color: attrLabel.color }}>
                            <AnimatedNumber value={attractivenessScore} suffix="/100" duration={1000} />
                        </div>
                        <div className="burn-label">Investor Attractiveness Score</div>

                        <div style={{ marginTop: 20 }}>
                            <div className="progress-bar-track" style={{ height: 10, borderRadius: 5 }}>
                                <motion.div
                                    style={{ height: '100%', borderRadius: 5, background: `linear-gradient(90deg, ${attrLabel.color}, ${attrLabel.color}aa)`, boxShadow: `0 0 12px ${attrLabel.color}60` }}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${attractivenessScore}%` }}
                                    transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
                                />
                            </div>
                            <div style={{ marginTop: 8, fontSize: 13, fontWeight: 700, color: attrLabel.color }}>{attrLabel.label}</div>
                        </div>

                        <div className="attractiveness-factors">
                            {[
                                { label: 'ROI Factor', val: 35, desc: '35% weight' },
                                { label: 'Market Size', val: 25, desc: '25% weight' },
                                { label: 'Execution Score', val: 25, desc: '25% weight' },
                                { label: 'Risk Adj.', val: 15, desc: '15% weight' },
                            ].map(f => (
                                <div key={f.label} className="attr-factor">
                                    <span className="attr-factor-label">{f.label}</span>
                                    <span className="attr-factor-weight">{f.desc}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
