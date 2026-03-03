import jsPDF from 'jspdf';
import { getScoreLabel, getRiskLabel, formatCurrency } from './calculations';

export async function exportToPDF(data, metrics, startupName) {
    const doc = new jsPDF({ format: 'a4', unit: 'mm' });
    const pageWidth = 210;
    const margin = 20;
    const contentWidth = pageWidth - margin * 2;

    let y = 0;

    const colors = {
        navy: [15, 23, 42],
        teal: [20, 184, 166],
        blue: [59, 130, 246],
        purple: [99, 102, 241],
        green: [34, 197, 94],
        red: [239, 68, 68],
        orange: [245, 158, 11],
        white: [255, 255, 255],
        gray: [100, 116, 139],
        light: [241, 245, 249],
    };

    // ─── HEADER ─────────────────────────────────────────────────────────────────
    doc.setFillColor(...colors.navy);
    doc.rect(0, 0, 210, 55, 'F');

    // Gradient overlay with teal bar
    doc.setFillColor(...colors.teal);
    doc.rect(0, 0, 4, 55, 'F');

    // Company tag
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...colors.teal);
    doc.text('STARTUPSCOPE™  |  CONFIDENTIAL ANALYSIS REPORT', margin, 14);

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(...colors.white);
    doc.text(startupName || 'Business Analysis', margin, 28);

    // Subtitle
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...colors.gray);
    doc.text('Smart Business Feasibility Evaluation Report', margin, 38);

    // Date
    doc.setFontSize(9);
    doc.text(`Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`, margin, 47);

    y = 68;

    // ─── FEASIBILITY SCORE SECTION ──────────────────────────────────────────────
    const scoreLabel = getScoreLabel(metrics.feasibilityScore);
    const scoreColor = scoreLabel.class === 'excellent' ? colors.green
        : scoreLabel.class === 'good' ? colors.teal
            : scoreLabel.class === 'average' ? colors.orange
                : colors.red;

    // Score card background
    doc.setFillColor(240, 253, 250);
    doc.roundedRect(margin, y, contentWidth, 38, 4, 4, 'F');
    doc.setDrawColor(...colors.teal);
    doc.setLineWidth(0.5);
    doc.roundedRect(margin, y, contentWidth, 38, 4, 4, 'S');

    // Score number
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(36);
    doc.setTextColor(...scoreColor);
    doc.text(`${metrics.feasibilityScore}`, margin + 12, y + 25);

    doc.setFontSize(10);
    doc.setTextColor(...colors.gray);
    doc.text('/100', margin + 36, y + 25);

    // Score label
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...scoreColor);
    doc.text(`${scoreLabel.label} Feasibility`, margin + 60, y + 16);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...colors.gray);
    doc.text('Overall business viability score based on financial analysis and market conditions.', margin + 60, y + 25);

    y += 50;

    // ─── KEY METRICS GRID ────────────────────────────────────────────────────────
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...colors.navy);
    doc.text('KEY FINANCIAL METRICS', margin, y);
    y += 8;

    doc.setDrawColor(...colors.teal);
    doc.setLineWidth(2);
    doc.line(margin, y, margin + 50, y);
    y += 10;

    const metricBoxes = [
        { label: 'Monthly Profit', value: formatCurrency(metrics.monthlyProfit), color: metrics.monthlyProfit >= 0 ? colors.green : colors.red },
        { label: 'Annual ROI', value: `${metrics.roi.toFixed(1)}%`, color: metrics.roi > 20 ? colors.teal : colors.orange },
        { label: 'Break-Even', value: metrics.breakEvenMonths === Infinity ? 'N/A' : `${metrics.breakEvenMonths} mo.`, color: metrics.breakEvenMonths <= 12 ? colors.green : colors.orange },
        { label: 'Risk Index', value: `${metrics.riskIndex}/100`, color: metrics.riskIndex <= 40 ? colors.green : metrics.riskIndex <= 65 ? colors.orange : colors.red },
    ];

    const boxW = (contentWidth - 12) / 4;
    metricBoxes.forEach((box, i) => {
        const bx = margin + i * (boxW + 4);
        doc.setFillColor(...colors.light);
        doc.roundedRect(bx, y, boxW, 28, 3, 3, 'F');
        doc.setFillColor(...box.color);
        doc.rect(bx, y, boxW, 3, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(...box.color);
        doc.text(box.value, bx + boxW / 2, y + 17, { align: 'center' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7);
        doc.setTextColor(...colors.gray);
        doc.text(box.label.toUpperCase(), bx + boxW / 2, y + 24, { align: 'center' });
    });

    y += 40;

    // ─── INPUT PARAMETERS ───────────────────────────────────────────────────────
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...colors.navy);
    doc.text('INPUT PARAMETERS', margin, y);
    y += 8;

    doc.setDrawColor(...colors.blue);
    doc.line(margin, y, margin + 50, y);
    y += 10;

    const params = [
        ['Initial Investment', formatCurrency(data.investment)],
        ['Monthly Expenses', formatCurrency(data.monthlyExpenses)],
        ['Expected Monthly Revenue', formatCurrency(data.monthlyRevenue)],
        ['Market Size', data.marketSize.charAt(0).toUpperCase() + data.marketSize.slice(1)],
        ['Competition Level', data.competition.charAt(0).toUpperCase() + data.competition.slice(1)],
    ];

    params.forEach(([label, value], i) => {
        const rowY = y + i * 9;
        if (i % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, rowY - 4, contentWidth, 9, 'F');
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        doc.setTextColor(...colors.gray);
        doc.text(label, margin + 4, rowY + 1);
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...colors.navy);
        doc.text(value, pageWidth - margin - 4, rowY + 1, { align: 'right' });
    });

    y += params.length * 9 + 14;

    // ─── 12-MONTH PROJECTION TABLE ───────────────────────────────────────────────
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...colors.navy);
    doc.text('12-MONTH FINANCIAL PROJECTION', margin, y);
    y += 8;

    doc.setDrawColor(...colors.purple);
    doc.line(margin, y, margin + 60, y);
    y += 10;

    // Table header
    doc.setFillColor(...colors.navy);
    doc.rect(margin, y, contentWidth, 8, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...colors.white);
    const cols = ['Month', 'Revenue', 'Expenses', 'Profit', 'Cumulative'];
    const colW = contentWidth / 5;
    cols.forEach((col, i) => {
        doc.text(col, margin + i * colW + colW / 2, y + 5.5, { align: 'center' });
    });
    y += 8;

    metrics.projections.forEach((p, idx) => {
        if (idx % 2 === 0) {
            doc.setFillColor(248, 250, 252);
            doc.rect(margin, y, contentWidth, 7, 'F');
        }
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);

        const vals = [p.month, formatCurrency(p.revenue), formatCurrency(p.expenses), formatCurrency(p.profit), formatCurrency(p.cumulative)];
        vals.forEach((val, i) => {
            const isProfit = i >= 3;
            const isNeg = isProfit && parseFloat(val.replace(/[^0-9.-]/g, '')) < 0;
            doc.setTextColor(...(isNeg ? colors.red : (isProfit ? colors.teal : colors.navy)));
            doc.text(val, margin + i * colW + colW / 2, y + 5, { align: 'center' });
        });
        y += 7;
    });

    y += 16;

    // ─── RISK ANALYSIS ──────────────────────────────────────────────────────────
    const riskLabel = getRiskLabel(metrics.riskIndex);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...colors.navy);
    doc.text('RISK ANALYSIS', margin, y);
    y += 8;

    doc.setDrawColor(...colors.orange);
    doc.line(margin, y, margin + 40, y);
    y += 10;

    doc.setFillColor(255, 251, 235);
    doc.roundedRect(margin, y, contentWidth, 20, 3, 3, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...colors.orange);
    doc.text(`Risk Rating: ${riskLabel.label} (${metrics.riskIndex}/100)`, margin + 8, y + 8);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...colors.gray);
    doc.text('Risk index is calculated based on revenue-expense ratio, break-even timeline, market size, and competition factors.', margin + 8, y + 16, { maxWidth: contentWidth - 16 });

    y += 30;

    // ─── EXECUTIVE SUMMARY ──────────────────────────────────────────────────────
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...colors.navy);
    doc.text('EXECUTIVE SUMMARY & RECOMMENDATIONS', margin, y);
    y += 8;

    doc.setDrawColor(...colors.green);
    doc.line(margin, y, margin + 70, y);
    y += 10;

    const summaryText = `This feasibility analysis for ${startupName || 'the startup'} indicates a ${scoreLabel.label.toLowerCase()} overall viability with a score of ${metrics.feasibilityScore}/100. The business projects monthly profits of ${formatCurrency(metrics.monthlyProfit)}, with an annual ROI of ${metrics.roi.toFixed(1)}%. Break-even is estimated at ${metrics.breakEvenMonths === Infinity ? 'an undetermined period' : metrics.breakEvenMonths + ' months'}. Risk is assessed as ${riskLabel.label.toLowerCase()} (${metrics.riskIndex}/100). For optimal growth, focus on ${metrics.roi < 30 ? 'improving pricing and margins' : 'scaling customer acquisition'} and ${metrics.riskIndex > 50 ? 'reducing operational expenses to lower risk' : 'maintaining the current lean cost structure'}.`;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const lines = doc.splitTextToSize(summaryText, contentWidth);
    doc.text(lines, margin, y);
    y += lines.length * 5 + 15;

    // ─── FOOTER ─────────────────────────────────────────────────────────────────
    const finalY = 280;
    doc.setFillColor(...colors.navy);
    doc.rect(0, finalY, 210, 17, 'F');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...colors.gray);
    doc.text('Generated by StartupScope™ – Smart Business Feasibility Evaluator  •  startupscope.io  •  This report is for informational purposes only.', 105, finalY + 7, { align: 'center' });
    doc.setTextColor(...colors.teal);
    doc.text(`Page 1 of 1  •  ${new Date().toISOString().split('T')[0]}`, 105, finalY + 13, { align: 'center' });

    doc.save(`${(startupName || 'startup')}-feasibility-report.pdf`);
}
