import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { generateElevatorPitch } from '../utils/calculations';

export default function PitchGenerator({ pitchData }) {
    const [copied, setCopied] = useState(false);
    const [animating, setAnimating] = useState(false);

    const pitch = generateElevatorPitch(pitchData);
    const wordCount = pitch.split(/\s+/).length;
    const readingSeconds = Math.round(wordCount / 2.5); // ~150wpm spoken

    const copyToClipboard = () => {
        navigator.clipboard.writeText(pitch);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
    };

    const handleGenerate = () => {
        setAnimating(true);
        setTimeout(() => setAnimating(false), 600);
    };

    return (
        <div className="glass-card" style={{ marginBottom: 32 }}>
            <div className="card-content">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 8 }}>
                    <div>
                        <h2 className="section-title">
                            <div className="section-title-icon">🎙</div>
                            Investor Pitch Generator
                        </h2>
                        <p className="section-subtitle">Auto-synthesized 30-second elevator pitch from your business data</p>
                    </div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <div className="pitch-timer">
                            <span className="pitch-timer-icon">⏱</span>
                            ~{readingSeconds}s spoken
                        </div>
                        <button className="btn-secondary" onClick={copyToClipboard}>
                            {copied ? '✅ Copied!' : '📋 Copy Pitch'}
                        </button>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {!animating && (
                        <motion.div
                            key="pitch"
                            className="pitch-display"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.4 }}
                        >
                            {pitch.split('\n\n').map((para, i) => (
                                <p key={i} className={`pitch-para ${i === 0 ? 'pitch-para-lead' : ''}`}>
                                    {para}
                                </p>
                            ))}
                        </motion.div>
                    )}
                    {animating && (
                        <motion.div
                            key="loading"
                            className="pitch-loading"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <div className="pitch-shimmer-line" style={{ width: '90%' }} />
                            <div className="pitch-shimmer-line" style={{ width: '75%' }} />
                            <div className="pitch-shimmer-line" style={{ width: '85%' }} />
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="pitch-meta">
                    <div className="pitch-stat">
                        <span className="pitch-stat-icon">📊</span>
                        <span>{wordCount} words</span>
                    </div>
                    <div className="pitch-stat">
                        <span className="pitch-stat-icon">🎯</span>
                        <span>Investor-ready format</span>
                    </div>
                    <div className="pitch-stat">
                        <span className="pitch-stat-icon">⚡</span>
                        <span>Data-driven narrative</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
