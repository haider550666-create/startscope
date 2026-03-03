import { useEffect, useRef } from 'react';
import { getRiskLabel } from '../utils/calculations';

export default function RiskGauge({ value }) {
    const needleRef = useRef(null);
    const { label, color } = getRiskLabel(value);

    // Convert 0–100 risk to angle: -90° (low) to +90° (high)
    const angle = (value / 100) * 180 - 90;

    // Arc color: gradient stops based on risk
    const gradientColor = value <= 30 ? '#22c55e' : value <= 55 ? '#f59e0b' : value <= 75 ? '#f97316' : '#ef4444';

    const cx = 90, cy = 85, r = 70;

    // Generate arc path
    function polarToXY(angleDeg, radius) {
        const rad = (angleDeg * Math.PI) / 180;
        return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
    }

    function arcPath(startDeg, endDeg, innerR, outerR) {
        const s1 = polarToXY(startDeg, outerR);
        const e1 = polarToXY(endDeg, outerR);
        const s2 = polarToXY(endDeg, innerR);
        const e2 = polarToXY(startDeg, innerR);
        return `M ${s1.x} ${s1.y} A ${outerR} ${outerR} 0 0 1 ${e1.x} ${e1.y} L ${s2.x} ${s2.y} A ${innerR} ${innerR} 0 0 0 ${e2.x} ${e2.y} Z`;
    }

    // Needle endpoint
    const needleEnd = polarToXY(angle - 180, r - 10);

    return (
        <div className="risk-gauge-container">
            <svg width="180" height="110" viewBox="0 0 180 110" overflow="visible">
                <defs>
                    <linearGradient id="gaugeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#22c55e" />
                        <stop offset="35%" stopColor="#f59e0b" />
                        <stop offset="70%" stopColor="#f97316" />
                        <stop offset="100%" stopColor="#ef4444" />
                    </linearGradient>
                </defs>

                {/* Background arc */}
                <path d={arcPath(-180, 0, r - 18, r)} fill="rgba(255,255,255,0.07)" />

                {/* Colored arc up to value */}
                <path
                    d={arcPath(-180, angle - 180, r - 18, r)}
                    fill="url(#gaugeGrad)"
                    opacity="0.9"
                    style={{ transition: 'd 0.8s cubic-bezier(0.4,0,0.2,1)' }}
                />

                {/* Tick marks */}
                {[0, 25, 50, 75, 100].map((tick) => {
                    const tAngle = (tick / 100) * 180 - 180;
                    const outer = polarToXY(tAngle, r + 4);
                    const inner = polarToXY(tAngle, r - 18);
                    return (
                        <line
                            key={tick}
                            x1={inner.x} y1={inner.y}
                            x2={outer.x} y2={outer.y}
                            stroke="rgba(255,255,255,0.2)"
                            strokeWidth="1.5"
                        />
                    );
                })}

                {/* Needle */}
                <line
                    ref={needleRef}
                    x1={cx} y1={cy}
                    x2={needleEnd.x} y2={needleEnd.y}
                    stroke={color}
                    strokeWidth="3"
                    strokeLinecap="round"
                    style={{ transition: 'x2 0.8s cubic-bezier(0.34,1.56,0.64,1), y2 0.8s cubic-bezier(0.34,1.56,0.64,1)' }}
                />
                <circle cx={cx} cy={cy} r="6" fill={color} />
                <circle cx={cx} cy={cy} r="3" fill="var(--bg-primary)" />
            </svg>

            <div className="risk-value-display">
                <div className="risk-value-number" style={{ color }}>
                    {value}
                </div>
                <div className="risk-label" style={{ color }}>{label}</div>
            </div>

            <div className="risk-zones">
                {[
                    { label: 'Low', color: '#22c55e', range: '0–30' },
                    { label: 'Moderate', color: '#f59e0b', range: '31–55' },
                    { label: 'High', color: '#f97316', range: '56–75' },
                    { label: 'Critical', color: '#ef4444', range: '76+' },
                ].map(z => (
                    <div key={z.label} className="risk-zone">
                        <div className="risk-zone-dot" style={{ background: z.color }} />
                        <span>{z.label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}
