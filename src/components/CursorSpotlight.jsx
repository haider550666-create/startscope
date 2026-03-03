import { useEffect, useRef } from 'react';

export default function CursorSpotlight() {
    const spotRef = useRef(null);
    const trailRef = useRef([]);
    const posRef = useRef({ x: 0, y: 0 });
    const rafRef = useRef(null);

    useEffect(() => {
        const spot = spotRef.current;
        if (!spot) return;

        const onMove = (e) => {
            posRef.current = { x: e.clientX, y: e.clientY };
        };

        // Smooth follow with RAF
        const animate = () => {
            if (spot) {
                spot.style.left = posRef.current.x + 'px';
                spot.style.top = posRef.current.y + 'px';
            }
            rafRef.current = requestAnimationFrame(animate);
        };

        window.addEventListener('mousemove', onMove, { passive: true });
        rafRef.current = requestAnimationFrame(animate);

        // Hover amplification on interactive elements
        const onEnter = (e) => {
            if (e.target.matches('button, a, input, select, [role="button"], .glass-card')) {
                spot.classList.add('spotlight-hover');
            }
        };
        const onLeave = () => spot.classList.remove('spotlight-hover');

        document.addEventListener('mouseenter', onEnter, true);
        document.addEventListener('mouseleave', onLeave, true);

        return () => {
            window.removeEventListener('mousemove', onMove);
            document.removeEventListener('mouseenter', onEnter, true);
            document.removeEventListener('mouseleave', onLeave, true);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };
    }, []);

    return (
        <>
            <div ref={spotRef} className="cursor-spotlight" />
            <style>{`
        * { cursor: none !important; }
        a, button, input, select, [role="button"] { cursor: none !important; }
      `}</style>
        </>
    );
}
