import { motion } from 'framer-motion';

const MODES = [
    {
        id: 'conservative',
        label: 'Conservative',
        icon: '🛡',
        desc: 'Revenue ×0.75 / Costs ×1.15',
        color: '#f59e0b',
        glow: 'rgba(245,158,11,0.3)',
    },
    {
        id: 'realistic',
        label: 'Realistic',
        icon: '🎯',
        desc: 'Base projections (1× multiplier)',
        color: '#14b8a6',
        glow: 'rgba(20,184,166,0.3)',
    },
    {
        id: 'aggressive',
        label: 'Aggressive',
        icon: '🚀',
        desc: 'Revenue ×1.30 / Costs ×0.90',
        color: '#3b82f6',
        glow: 'rgba(59,130,246,0.3)',
    },
];

export default function GrowthSimulator({ value, onChange }) {
    return (
        <div className="glass-card" style={{ marginBottom: 32 }}>
            <div className="card-content">
                <h2 className="section-title">
                    <div className="section-title-icon">📡</div>
                    Growth Simulator
                </h2>
                <p className="section-subtitle">Toggle projection scenarios — all charts and metrics update instantly</p>

                <div className="growth-mode-grid">
                    {MODES.map((mode) => {
                        const active = value === mode.id;
                        return (
                            <motion.button
                                key={mode.id}
                                className={`growth-mode-btn ${active ? 'active' : ''}`}
                                style={{
                                    '--mode-color': mode.color,
                                    '--mode-glow': mode.glow,
                                    borderColor: active ? mode.color : 'var(--card-border)',
                                    background: active ? `rgba(${hexToRgb(mode.color)}, 0.1)` : 'var(--bg-card)',
                                    boxShadow: active ? `0 0 24px ${mode.glow}, inset 0 0 24px ${mode.glow}` : 'none',
                                }}
                                onClick={() => onChange(mode.id)}
                                whileHover={{ scale: 1.02, y: -2 }}
                                whileTap={{ scale: 0.98 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                            >
                                <div className="growth-mode-icon" style={{ color: mode.color }}>{mode.icon}</div>
                                <div className="growth-mode-label" style={{ color: active ? mode.color : 'var(--text-primary)' }}>
                                    {mode.label}
                                </div>
                                <div className="growth-mode-desc">{mode.desc}</div>
                                {active && (
                                    <motion.div
                                        className="growth-mode-active-dot"
                                        initial={{ scale: 0 }}
                                        animate={{ scale: 1 }}
                                        style={{ background: mode.color, boxShadow: `0 0 8px ${mode.color}` }}
                                    />
                                )}
                            </motion.button>
                        );
                    })}
                </div>

                <div className="growth-mode-info">
                    {MODES.filter(m => m.id === value).map(mode => (
                        <div key={mode.id} className="mode-info-banner" style={{ borderColor: mode.color, background: `rgba(${hexToRgb(mode.color)}, 0.06)` }}>
                            <span style={{ fontSize: 18 }}>{mode.icon}</span>
                            <div>
                                <strong style={{ color: mode.color }}>{mode.label} Mode Active</strong>
                                <span style={{ color: 'var(--text-secondary)', marginLeft: 8, fontSize: 13 }}>{mode.desc} — All projections calculated with this scenario</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function hexToRgb(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `${r},${g},${b}`;
}
