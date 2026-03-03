import { useCallback, useEffect, useRef } from 'react';
import Particles from '@tsparticles/react';
import { loadSlim } from '@tsparticles/slim';

export default function ParticleBackground() {
    const initialized = useRef(false);

    const particlesInit = useCallback(async (engine) => {
        if (!initialized.current) {
            await loadSlim(engine);
            initialized.current = true;
        }
    }, []);

    const options = {
        background: { color: { value: 'transparent' } },
        fpsLimit: 60,
        interactivity: {
            events: {
                onHover: { enable: true, mode: 'repulse' },
                resize: true,
            },
            modes: {
                repulse: { distance: 80, duration: 0.4 },
            },
        },
        particles: {
            color: { value: ['#14b8a6', '#3b82f6', '#6366f1', '#ffffff'] },
            links: {
                color: '#14b8a6',
                distance: 150,
                enable: true,
                opacity: 0.06,
                width: 1,
            },
            move: {
                direction: 'none',
                enable: true,
                outModes: { default: 'bounce' },
                random: true,
                speed: 0.4,
                straight: false,
            },
            number: { density: { enable: true, area: 900 }, value: 55 },
            opacity: { value: { min: 0.03, max: 0.12 }, animation: { enable: true, speed: 0.8 } },
            shape: { type: 'circle' },
            size: { value: { min: 1, max: 3 } },
        },
        detectRetina: true,
    };

    return (
        <Particles
            id="tsparticles"
            init={particlesInit}
            options={options}
            style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none' }}
        />
    );
}
