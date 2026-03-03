import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale, LinearScale, PointElement, LineElement,
    BarElement, Title, Tooltip, Legend, Filler
);

const pluginChartAnimator = {
    id: 'customAnimation',
};

// ===== 12-MONTH PROJECTION LINE CHART =====
export function ProjectionChart({ projections }) {
    const labels = projections.map(p => p.month);
    const revenueData = projections.map(p => p.revenue);
    const expensesData = projections.map(p => p.expenses);
    const profitData = projections.map(p => p.profit);

    const data = {
        labels,
        datasets: [
            {
                label: 'Revenue',
                data: revenueData,
                borderColor: '#14b8a6',
                backgroundColor: 'rgba(20, 184, 166, 0.08)',
                tension: 0.4,
                fill: false,
                borderWidth: 2.5,
                pointRadius: 3,
                pointHoverRadius: 6,
                pointBackgroundColor: '#14b8a6',
            },
            {
                label: 'Expenses',
                data: expensesData,
                borderColor: '#ef4444',
                backgroundColor: 'rgba(239, 68, 68, 0.08)',
                tension: 0.4,
                fill: false,
                borderWidth: 2,
                borderDash: [5, 5],
                pointRadius: 3,
                pointHoverRadius: 6,
                pointBackgroundColor: '#ef4444',
            },
            {
                label: 'Net Profit',
                data: profitData,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.12)',
                tension: 0.4,
                fill: true,
                borderWidth: 2.5,
                pointRadius: 3,
                pointHoverRadius: 6,
                pointBackgroundColor: '#3b82f6',
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: {
            duration: 1000,
            easing: 'easeOutQuart',
        },
        plugins: {
            legend: {
                position: 'top',
                labels: {
                    color: '#94a3b8',
                    usePointStyle: true,
                    pointStyleWidth: 10,
                    padding: 16,
                    font: { size: 12, family: 'Inter' },
                },
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#f1f5f9',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(255,255,255,0.08)',
                borderWidth: 1,
                padding: 12,
                callbacks: {
                    label: (context) => {
                        const val = context.raw;
                        const formatted = Math.abs(val) >= 1000 ? `$${(val / 1000).toFixed(1)}K` : `$${val.toLocaleString()}`;
                        return ` ${context.dataset.label}: ${formatted}`;
                    },
                },
            },
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                ticks: { color: '#64748b', font: { size: 11 } },
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.04)', drawBorder: false },
                ticks: {
                    color: '#64748b',
                    font: { size: 11 },
                    callback: (v) => Math.abs(v) >= 1000 ? `$${(v / 1000).toFixed(0)}K` : `$${v}`,
                },
            },
        },
    };

    return <Line data={data} options={options} />;
}

// ===== REVENUE VS EXPENSES BAR CHART =====
export function ComparisonChart({ projections }) {
    // Show quarterly averages to keep it clean
    const quarters = [
        { label: 'Q1', months: projections.slice(0, 3) },
        { label: 'Q2', months: projections.slice(3, 6) },
        { label: 'Q3', months: projections.slice(6, 9) },
        { label: 'Q4', months: projections.slice(9, 12) },
    ];

    const avg = (arr, key) => Math.round(arr.reduce((s, p) => s + p[key], 0) / arr.length);

    const data = {
        labels: quarters.map(q => q.label),
        datasets: [
            {
                label: 'Revenue',
                data: quarters.map(q => avg(q.months, 'revenue')),
                backgroundColor: 'rgba(20, 184, 166, 0.6)',
                borderColor: '#14b8a6',
                borderWidth: 1.5,
                borderRadius: 6,
            },
            {
                label: 'Expenses',
                data: quarters.map(q => avg(q.months, 'expenses')),
                backgroundColor: 'rgba(239, 68, 68, 0.5)',
                borderColor: '#ef4444',
                borderWidth: 1.5,
                borderRadius: 6,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1000, easing: 'easeOutQuart' },
        plugins: {
            legend: {
                labels: {
                    color: '#94a3b8',
                    usePointStyle: true,
                    font: { size: 11 },
                },
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#f1f5f9',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(255,255,255,0.08)',
                borderWidth: 1,
                callbacks: {
                    label: (ctx) => {
                        const v = ctx.raw;
                        return ` ${ctx.dataset.label}: $${v >= 1000 ? (v / 1000).toFixed(1) + 'K' : v.toLocaleString()}`;
                    },
                },
            },
        },
        scales: {
            x: {
                grid: { display: false },
                ticks: { color: '#64748b' },
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: {
                    color: '#64748b',
                    callback: (v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v}`,
                },
            },
        },
    };

    return <Bar data={data} options={options} />;
}

// ===== BREAK-EVEN TIMELINE MINI CHART =====
export function BreakEvenChart({ projections, breakEvenMonths }) {
    const labels = projections.map(p => p.month);
    const cumulativeData = projections.map(p => p.cumulative);

    const data = {
        labels,
        datasets: [
            {
                label: 'Cumulative Cash Flow',
                data: cumulativeData,
                borderColor: (ctx) => {
                    const val = ctx.raw;
                    if (!val) return '#6366f1';
                    return val >= 0 ? '#22c55e' : '#6366f1';
                },
                segment: {
                    borderColor: (ctx) => {
                        const prev = ctx.p0.parsed.y;
                        const next = ctx.p1.parsed.y;
                        return prev >= 0 || next >= 0 ? '#22c55e' : '#6366f1';
                    },
                },
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 2.5,
                pointRadius: 2,
                pointHoverRadius: 5,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 1000, easing: 'easeOutQuart' },
        plugins: {
            legend: { display: false },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#f1f5f9',
                bodyColor: '#94a3b8',
                borderColor: 'rgba(255,255,255,0.08)',
                borderWidth: 1,
                callbacks: {
                    label: (ctx) => {
                        const v = ctx.raw;
                        return ` Cash Flow: ${v < 0 ? '-' : ''}$${Math.abs(v) >= 1000 ? (Math.abs(v) / 1000).toFixed(1) + 'K' : Math.abs(v).toLocaleString()}`;
                    },
                },
            },
            annotation: {},
        },
        scales: {
            x: {
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: { color: '#64748b', font: { size: 10 } },
            },
            y: {
                grid: { color: 'rgba(255,255,255,0.04)' },
                ticks: {
                    color: '#64748b',
                    font: { size: 10 },
                    callback: (v) => `$${v >= 1000 ? (v / 1000).toFixed(0) + 'K' : v >= -1000 && v < 0 ? '-' + Math.abs(v / 1000).toFixed(0) + 'K' : v}`,
                },
            },
        },
    };

    return <Line data={data} options={options} />;
}
