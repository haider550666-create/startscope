import { useEffect, useRef, useState } from 'react';

export default function AnimatedNumber({ value, prefix = '', suffix = '', decimals = 0, duration = 1200 }) {
    const [display, setDisplay] = useState(value);
    const startRef = useRef(value);
    const frameRef = useRef(null);
    const startTimeRef = useRef(null);

    useEffect(() => {
        const startValue = startRef.current;
        const endValue = value;
        startTimeRef.current = null;

        if (frameRef.current) cancelAnimationFrame(frameRef.current);

        function easeOutQuart(t) {
            return 1 - Math.pow(1 - t, 4);
        }

        function tick(timestamp) {
            if (!startTimeRef.current) startTimeRef.current = timestamp;
            const elapsed = timestamp - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);
            const eased = easeOutQuart(progress);
            const current = startValue + (endValue - startValue) * eased;

            setDisplay(parseFloat(current.toFixed(decimals)));

            if (progress < 1) {
                frameRef.current = requestAnimationFrame(tick);
            } else {
                startRef.current = endValue;
            }
        }

        frameRef.current = requestAnimationFrame(tick);
        return () => { if (frameRef.current) cancelAnimationFrame(frameRef.current); };
    }, [value, duration, decimals]);

    const absDisplay = Math.abs(display);
    const isNeg = display < 0;

    let formatted;
    if (absDisplay >= 1000000) {
        formatted = (absDisplay / 1000000).toFixed(1) + 'M';
    } else if (absDisplay >= 1000) {
        formatted = (absDisplay / 1000).toFixed(1) + 'K';
    } else {
        formatted = absDisplay.toFixed(decimals);
    }

    return (
        <span style={{ fontVariantNumeric: 'tabular-nums' }}>
            {isNeg ? '-' : ''}{prefix}{formatted}{suffix}
        </span>
    );
}
