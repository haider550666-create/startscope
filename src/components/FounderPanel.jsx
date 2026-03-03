import { useState } from 'react';
import { motion } from 'framer-motion';
import { calculateFounderScore, getFounderTier } from '../utils/calculations';

const SliderInput = ({ label, name, value, min, max, step = 1, onChange, color, description }) => {
    const pct = ((value - min) / (max - min)) * 100;
    return (
        <div className="slider-group">
            <div className="slider-header">
                <span className="slider-label">{label}</span>
                <span className="slider-value" style={{ color }}>{value}</span>
            </div>
            <div className="slider-description">{description}</div>
            <div className="slider-track-container">
                <input
                    type="range"
                    name={name}
                    min={min}
                    max={max}
                    step={step}
                    value={value}
                    onChange={onChange}
                    className="slider-input"
                    style={{ '--pct': `${pct}%`, '--accent': color }}
                />
            </div>
            <div className="slider-ticks">
                <span>Low</span>
                <span>Mid</span>
                <span>High</span>
            </div>
        </div>
    );
};

export default function FounderPanel({ founderData, onChange, founderScore }) {
    const tier = getFounderTier(founderScore);

    return (
        <div className="glass-card founder-panel">
            <div className="card-content">
                <div className="founder-panel-header">
                    <div>
                        <h2 className="section-title">
                            <div className="section-title-icon">🧠</div>
                            Founder Intelligence Layer
                        </h2>
                        <p className="section-subtitle">Non-linear execution strength algorithm — weighted by experience, team, and confidence</p>
                    </div>

                    {/* Score Display */}
                    <motion.div
                        className="founder-score-display"
                        key={founderScore}
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    >
                        <div className="founder-score-ring">
                            <svg width="110" height="110" viewBox="0 0 110 110">
                                <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                                <circle
                                    cx="55" cy="55" r="46"
                                    fill="none"
                                    stroke={tier.color}
                                    strokeWidth="8"
                                    strokeLinecap="round"
                                    strokeDasharray={`${2 * Math.PI * 46}`}
                                    strokeDashoffset={`${2 * Math.PI * 46 * (1 - founderScore / 100)}`}
                                    style={{ transform: 'rotate(-90deg)', transformOrigin: '55px 55px', transition: 'stroke-dashoffset 0.8s cubic-bezier(0.4,0,0.2,1)', filter: `drop-shadow(0 0 8px ${tier.color})` }}
                                />
                            </svg>
                            <div className="founder-score-center">
                                <span className="founder-score-number" style={{ color: tier.color }}>{founderScore}</span>
                            </div>
                        </div>
                        <div className="founder-tier">
                            <span className="founder-tier-icon">{tier.icon}</span>
                            <span className="founder-tier-label" style={{ color: tier.color }}>{tier.label}</span>
                        </div>
                    </motion.div>
                </div>

                <div className="founder-sliders">
                    <SliderInput
                        label="Years of Experience"
                        name="experience"
                        value={founderData.experience}
                        min={0} max={10}
                        onChange={onChange}
                        color="#14b8a6"
                        description="Industry & domain expertise depth"
                    />
                    <SliderInput
                        label="Team Size"
                        name="teamSize"
                        value={founderData.teamSize}
                        min={1} max={20}
                        onChange={onChange}
                        color="#3b82f6"
                        description="Optimal range: 3–7 core members"
                    />
                    <SliderInput
                        label="Execution Confidence"
                        name="confidence"
                        value={founderData.confidence}
                        min={1} max={10}
                        onChange={onChange}
                        color="#6366f1"
                        description="Realistic confidence score (>9 penalized)"
                    />
                </div>

                {/* Score breakdown */}
                <div className="founder-breakdown">
                    {[
                        { label: 'Experience Weight', val: Math.round(Math.pow(founderData.experience / 10, 0.7) * 40), max: 40, color: '#14b8a6' },
                        { label: 'Team Weight', val: Math.round((founderData.teamSize <= 1 ? 0.4 : founderData.teamSize <= 3 ? 0.7 : founderData.teamSize <= 7 ? 1.0 : founderData.teamSize <= 12 ? 0.85 : 0.65) * 25), max: 25, color: '#3b82f6' },
                        { label: 'Confidence Weight', val: Math.round(((founderData.confidence > 9 ? founderData.confidence * 0.85 : founderData.confidence) / 10) * 35), max: 35, color: '#6366f1' },
                    ].map(item => (
                        <div key={item.label} className="breakdown-item">
                            <div className="breakdown-label">{item.label} <span style={{ color: item.color }}>{item.val}/{item.max}</span></div>
                            <div className="progress-bar-track">
                                <div className="progress-bar-fill" style={{ width: `${(item.val / item.max) * 100}%`, background: item.color }} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
