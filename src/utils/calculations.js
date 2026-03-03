// ===== EXTENDED CALCULATIONS ENGINE =====
// Adds: Founder Score, Growth Simulator, Investor Attractiveness, Burn Rate, Strategic Engine

export function calculateMetrics(data, growthMode = 'realistic') {
    const { investment, monthlyExpenses, monthlyRevenue, marketSize, competition } = data;

    const modifier = getGrowthModifier(growthMode);

    // Apply growth mode modifiers to revenue and expenses
    const adjRevenue = monthlyRevenue * modifier.revMult;
    const adjExpenses = monthlyExpenses * modifier.expMult;

    const monthlyProfit = adjRevenue - adjExpenses;
    const breakEvenMonths = monthlyProfit > 0
        ? Math.ceil(investment / monthlyProfit)
        : Infinity;

    const annualProfit = monthlyProfit * 12;
    const roi = investment > 0 ? ((annualProfit / investment) * 100) : 0;

    const projections = generate12MonthProjection(investment, adjRevenue, adjExpenses, modifier);

    const riskIndex = calculateRiskIndex({
        investment, monthlyExpenses: adjExpenses, monthlyRevenue: adjRevenue,
        marketSize, competition, breakEvenMonths
    });

    const feasibilityScore = calculateFeasibilityScore({
        roi, riskIndex, breakEvenMonths, monthlyProfit, marketSize
    });

    return {
        monthlyProfit,
        breakEvenMonths,
        roi,
        riskIndex,
        feasibilityScore,
        projections,
        annualProfit,
        adjRevenue,
        adjExpenses,
        growthMode,
    };
}

function getGrowthModifier(mode) {
    const modes = {
        conservative: { revMult: 0.75, expMult: 1.15, revGrowth: 0.01, expGrowth: 0.008 },
        realistic: { revMult: 1.00, expMult: 1.00, revGrowth: 0.02, expGrowth: 0.005 },
        aggressive: { revMult: 1.30, expMult: 0.90, revGrowth: 0.04, expGrowth: 0.003 },
    };
    return modes[mode] || modes.realistic;
}

function generate12MonthProjection(investment, monthlyRevenue, monthlyExpenses, modifier) {
    const months = [];
    let cumulativeCashFlow = -investment;

    for (let i = 1; i <= 12; i++) {
        const revGrowth = 1 + (i - 1) * (modifier?.revGrowth ?? 0.02);
        const expGrowth = 1 + (i - 1) * (modifier?.expGrowth ?? 0.005);
        const revThisMonth = monthlyRevenue * revGrowth;
        const costThisMonth = monthlyExpenses * expGrowth;
        const profit = revThisMonth - costThisMonth;
        cumulativeCashFlow += profit;

        months.push({
            month: `M${i}`,
            revenue: Math.round(revThisMonth),
            expenses: Math.round(costThisMonth),
            profit: Math.round(profit),
            cumulative: Math.round(cumulativeCashFlow),
        });
    }

    return months;
}

function calculateRiskIndex({ investment, monthlyExpenses, monthlyRevenue, marketSize, competition, breakEvenMonths }) {
    let risk = 30;

    const ratio = monthlyRevenue / (monthlyExpenses || 1);
    if (ratio < 0.8) risk += 30;
    else if (ratio < 1.0) risk += 20;
    else if (ratio < 1.2) risk += 10;
    else if (ratio >= 2.0) risk -= 10;

    if (breakEvenMonths === Infinity) risk += 25;
    else if (breakEvenMonths > 24) risk += 15;
    else if (breakEvenMonths > 12) risk += 8;
    else if (breakEvenMonths <= 6) risk -= 10;

    if (marketSize === 'small') risk += 15;
    else if (marketSize === 'medium') risk += 5;
    else if (marketSize === 'large') risk -= 8;

    if (competition === 'high') risk += 15;
    else if (competition === 'medium') risk += 5;
    else if (competition === 'low') risk -= 8;

    const marginRatio = (monthlyRevenue - monthlyExpenses) / (monthlyRevenue || 1);
    if (investment > 100000 && marginRatio < 0.2) risk += 10;

    return Math.max(0, Math.min(100, Math.round(risk)));
}

function calculateFeasibilityScore({ roi, riskIndex, breakEvenMonths, monthlyProfit, marketSize }) {
    let score = 50;

    if (roi > 100) score += 30;
    else if (roi > 50) score += 20;
    else if (roi > 20) score += 12;
    else if (roi > 0) score += 5;
    else score -= 20;

    score += Math.round((100 - riskIndex) / 4);

    if (breakEvenMonths === Infinity) score -= 25;
    else if (breakEvenMonths <= 6) score += 15;
    else if (breakEvenMonths <= 12) score += 8;
    else if (breakEvenMonths <= 24) score += 2;
    else score -= 10;

    if (marketSize === 'large') score += 8;
    else if (marketSize === 'medium') score += 3;
    if (monthlyProfit > 0) score += 5;

    return Math.max(0, Math.min(100, Math.round(score)));
}

// ===== FOUNDER INTELLIGENCE LAYER =====
export function calculateFounderScore({ experience, teamSize, confidence }) {
    // Non-linear weighted algorithm
    // Experience: 0–10 → exponential weight (senior founders matter more)
    const expScore = Math.pow(experience / 10, 0.7) * 40;

    // Team Size: optimal is 3–7, diminishing returns
    const teamFactor = teamSize <= 1 ? 0.4
        : teamSize <= 3 ? 0.7
            : teamSize <= 7 ? 1.0
                : teamSize <= 12 ? 0.85
                    : 0.65;
    const teamScore = teamFactor * 25;

    // Confidence: direct but with a ceiling penalty for overconfidence (>9)
    const confAdjusted = confidence > 9 ? confidence * 0.85 : confidence;
    const confScore = (confAdjusted / 10) * 35;

    const raw = expScore + teamScore + confScore;
    return Math.max(0, Math.min(100, Math.round(raw)));
}

export function getFounderTier(score) {
    if (score >= 80) return { label: 'Elite Operator', color: '#22c55e', icon: '🏆' };
    if (score >= 60) return { label: 'Experienced Builder', color: '#14b8a6', icon: '🚀' };
    if (score >= 40) return { label: 'Early Founder', color: '#f59e0b', icon: '📈' };
    return { label: 'First-Timer', color: '#ef4444', icon: '🌱' };
}

// ===== INVESTOR ATTRACTIVENESS SCORE =====
export function calculateAttractivenessScore({ roi, marketSize, founderScore, riskIndex }) {
    let score = 0;

    // ROI weight: 35%
    const roiNorm = Math.min(100, Math.max(0, roi)) / 3;
    score += roiNorm * 0.35;

    // Market size weight: 25%
    const marketBonus = marketSize === 'large' ? 100 : marketSize === 'medium' ? 60 : 30;
    score += marketBonus * 0.25;

    // Founder/Execution weight: 25%
    score += founderScore * 0.25;

    // Risk (inverted) weight: 15%
    score += (100 - riskIndex) * 0.15;

    return Math.max(0, Math.min(100, Math.round(score)));
}

export function getAttractivenessLabel(score) {
    if (score >= 80) return { label: 'Highly Attractive', color: '#22c55e', icon: '🔥' };
    if (score >= 60) return { label: 'Attractive', color: '#14b8a6', icon: '⭐' };
    if (score >= 40) return { label: 'Moderate Interest', color: '#f59e0b', icon: '👍' };
    return { label: 'Needs Work', color: '#ef4444', icon: '⚠️' };
}

// ===== BURN RATE / RUNWAY =====
export function calculateBurnData({ investment, monthlyExpenses, monthlyRevenue }) {
    const netBurn = monthlyExpenses - monthlyRevenue;
    const burnPositive = netBurn > 0;
    const runwayMonths = burnPositive
        ? Math.floor(investment / netBurn)
        : Infinity;

    const burnRate = Math.max(0, netBurn);
    const dangerZone = runwayMonths < 6;
    const warningZone = runwayMonths >= 6 && runwayMonths < 12;

    return {
        burnRate,
        runwayMonths,
        isBurning: burnPositive,
        dangerZone,
        warningZone,
        pctUsedPerMonth: investment > 0 ? (burnRate / investment) * 100 : 0,
        survivalPct: runwayMonths === Infinity ? 100 : Math.min(100, (runwayMonths / 24) * 100),
    };
}

// ===== STRATEGIC IF-THEN ENGINE =====
export function generateStrategicInsights({ investment, monthlyExpenses, monthlyRevenue, marketSize, competition, founderScore, growthMode }) {
    const insights = [];
    const baseMetrics = calculateMetrics({ investment, monthlyExpenses, monthlyRevenue, marketSize, competition }, growthMode);

    // Scenario: Reduce expenses by 10%
    const exp10 = calculateMetrics({ investment, monthlyExpenses: monthlyExpenses * 0.9, monthlyRevenue, marketSize, competition }, growthMode);
    const roiGain10exp = exp10.roi - baseMetrics.roi;
    insights.push({
        icon: '✂️',
        condition: '10% Expense Reduction',
        result: `ROI improves by ${roiGain10exp.toFixed(1)}pp → ${exp10.roi.toFixed(1)}%`,
        detail: `Break-even shifts to month ${exp10.breakEvenMonths === Infinity ? '∞' : exp10.breakEvenMonths} from ${baseMetrics.breakEvenMonths === Infinity ? '∞' : baseMetrics.breakEvenMonths}`,
        impact: roiGain10exp > 0 ? 'positive' : 'negative',
    });

    // Scenario: Increase revenue by 15%
    const rev15 = calculateMetrics({ investment, monthlyExpenses, monthlyRevenue: monthlyRevenue * 1.15, marketSize, competition }, growthMode);
    const roiGain15rev = rev15.roi - baseMetrics.roi;
    insights.push({
        icon: '📣',
        condition: '+15% Revenue Growth',
        result: `ROI surges to ${rev15.roi.toFixed(1)}% (${roiGain15rev > 0 ? '+' : ''}${roiGain15rev.toFixed(1)}pp)`,
        detail: `New monthly profit: $${rev15.monthlyProfit.toLocaleString()} vs current $${baseMetrics.monthlyProfit.toLocaleString()}`,
        impact: roiGain15rev > 0 ? 'positive' : 'negative',
    });

    // Scenario: Market expansion (upgrade to large)
    if (marketSize !== 'large') {
        const expanded = calculateMetrics({ investment, monthlyExpenses, monthlyRevenue, marketSize: 'large', competition }, growthMode);
        insights.push({
            icon: '🌍',
            condition: 'Enter Larger Market',
            result: `Feasibility score jumps from ${baseMetrics.feasibilityScore} → ${expanded.feasibilityScore}`,
            detail: 'Larger TAM reduces perceived risk and improves investor scoring significantly',
            impact: 'positive',
        });
    }

    // Scenario: Competition drops
    if (competition !== 'low') {
        const competitive = calculateMetrics({ investment, monthlyExpenses, monthlyRevenue, marketSize, competition: 'low' }, growthMode);
        insights.push({
            icon: '🏆',
            condition: 'Competitive Moat Established',
            result: `Risk index drops to ${competitive.riskIndex} (was ${baseMetrics.riskIndex})`,
            detail: 'Low competition means higher defensibility and superior investor confidence',
            impact: 'positive',
        });
    }

    // Team/founder impact
    if (founderScore < 60) {
        insights.push({
            icon: '👥',
            condition: 'Hire Senior Leadership',
            result: `Founder score from ${founderScore} → est. 75+`,
            detail: 'Strong execution team increases investor attractiveness by ~15–20 points',
            impact: 'positive',
        });
    }

    return insights.slice(0, 4);
}

// ===== COMPARISON ENGINE =====
export function generateComparison(baseData, compData, growthMode = 'realistic') {
    const base = calculateMetrics(baseData, growthMode);
    const comp = calculateMetrics(compData, growthMode);

    const fields = [
        { label: 'Monthly Profit', baseVal: base.monthlyProfit, compVal: comp.monthlyProfit, format: (v) => `$${Math.abs(v) >= 1000 ? (v / 1000).toFixed(1) + 'K' : v.toLocaleString()}`, higherBetter: true },
        { label: 'Annual ROI', baseVal: base.roi, compVal: comp.roi, format: (v) => `${v.toFixed(1)}%`, higherBetter: true },
        { label: 'Break-Even', baseVal: base.breakEvenMonths, compVal: comp.breakEvenMonths, format: (v) => v === Infinity ? '∞' : `${v} mo`, higherBetter: false },
        { label: 'Risk Index', baseVal: base.riskIndex, compVal: comp.riskIndex, format: (v) => `${v}/100`, higherBetter: false },
        { label: 'Feasibility', baseVal: base.feasibilityScore, compVal: comp.feasibilityScore, format: (v) => `${v}/100`, higherBetter: true },
    ];

    return { base, comp, fields };
}

// ===== PITCH GENERATOR =====
export function generateElevatorPitch({ startupName, investment, monthlyRevenue, monthlyExpenses, marketSize, competition, founderScore, roi, feasibilityScore, breakEvenMonths, attractivenessScore }) {
    const marketLabel = marketSize === 'large' ? 'a massive, global' : marketSize === 'medium' ? 'a growing regional' : 'a focused niche';
    const compLabel = competition === 'low' ? 'limited competition' : competition === 'medium' ? 'a competitive but penetrable market' : 'a highly competitive space we are disrupting';
    const roiLabel = roi > 80 ? 'exceptional' : roi > 40 ? 'strong' : roi > 10 ? 'solid' : 'growing';
    const teamLabel = founderScore >= 70 ? 'an elite, experienced team' : founderScore >= 50 ? 'a skilled, committed team' : 'a passionate founding team';
    const breakEvenText = breakEvenMonths === Infinity ? 'actively improving our path to profitability' : `reaching break-even in just ${breakEvenMonths} months`;
    const askText = investment >= 100000 ? `$${(investment / 1000).toFixed(0)}K` : `$${investment.toLocaleString()}`;

    return `${startupName || 'Our company'} is targeting ${marketLabel} market with ${compLabel}. 

We're generating $${(monthlyRevenue / 1000).toFixed(1)}K in monthly revenue with ${roiLabel} ${roi.toFixed(0)}% annual ROI, ${breakEvenText}.

Backed by ${teamLabel} with an execution strength of ${founderScore}/100, we deliver an investor attractiveness score of ${attractivenessScore}/100 — placing us in the top tier of fundable opportunities.

We're raising ${askText} to accelerate growth, capture market share, and build a defensible competitive position. Our feasibility score stands at ${feasibilityScore}/100 — ${feasibilityScore >= 75 ? 'exceptional by any metric.' : feasibilityScore >= 55 ? 'strong and validated.' : 'with clear upside to unlock.'}`;
}

// ===== SHARED UTILS (pass-through from original) =====
export function getScoreColor(score) {
    if (score >= 75) return '#22c55e';
    if (score >= 55) return '#14b8a6';
    if (score >= 35) return '#f59e0b';
    return '#ef4444';
}

export function getScoreLabel(score) {
    if (score >= 75) return { label: 'Excellent', class: 'excellent' };
    if (score >= 55) return { label: 'Good', class: 'good' };
    if (score >= 35) return { label: 'Average', class: 'average' };
    return { label: 'Poor', class: 'poor' };
}

export function getRiskLabel(risk) {
    if (risk <= 30) return { label: 'Low Risk', color: '#22c55e' };
    if (risk <= 55) return { label: 'Moderate', color: '#f59e0b' };
    if (risk <= 75) return { label: 'High Risk', color: '#f97316' };
    return { label: 'Critical', color: '#ef4444' };
}

export function generateInsights({ monthlyProfit, roi, riskIndex, breakEvenMonths, marketSize, competition, monthlyRevenue, monthlyExpenses }) {
    const strengths = [];
    const weaknesses = [];
    const suggestions = [];

    if (roi > 50) strengths.push('Strong annual ROI indicates excellent capital efficiency and profitability potential.');
    else if (roi > 20) strengths.push('Positive ROI demonstrates viable return on investment over the first year.');
    if (breakEvenMonths <= 12) strengths.push(`Fast break-even in ${breakEvenMonths} months signals strong unit economics and market fit.`);
    else if (breakEvenMonths <= 18) strengths.push('Achievable break-even timeline within typical startup runway expectations.');
    if (marketSize === 'large') strengths.push('Large addressable market creates strong growth ceiling and acquisition opportunities.');
    if (competition === 'low') strengths.push('Low competition landscape offers first-mover advantage and brand positioning opportunity.');
    if (monthlyProfit > 0) strengths.push(`Positive monthly cash flow of $${monthlyProfit.toLocaleString()} gives operational stability.`);
    while (strengths.length < 2) strengths.push('The business model demonstrates fundamental viability with manageable operational costs.');

    if (roi <= 0) weaknesses.push('Negative ROI suggests current cost structure or pricing model needs urgent revision.');
    else if (roi < 20) weaknesses.push('Below-average ROI may not justify the capital risk compared to market alternatives.');
    if (breakEvenMonths > 24 || breakEvenMonths === Infinity) weaknesses.push('Extended break-even period creates significant cash burn risk and investor concern.');
    else if (breakEvenMonths > 18) weaknesses.push('Break-even timeline exceeds 18 months, requiring adequate runway and burn management.');
    if (riskIndex > 60) weaknesses.push('Elevated risk index signals vulnerability to market downturns and competitive pressure.');
    if (competition === 'high') weaknesses.push('High competition requires differentiated value proposition and accelerated go-to-market execution.');
    if (marketSize === 'small') weaknesses.push('Limited market size constrains long-term revenue ceiling and exit multiples.');
    const marginRatio = (monthlyRevenue - monthlyExpenses) / (monthlyRevenue || 1);
    if (marginRatio < 0.2) weaknesses.push('Thin operating margins leave little buffer for market volatility or unexpected expenses.');
    while (weaknesses.length < 2) weaknesses.push('Continued market validation is essential before scaling operations and expenses.');

    if (roi < 50) suggestions.push('Explore pricing optimization — a 10–15% price increase with strong positioning can dramatically improve ROI.');
    if (monthlyExpenses > monthlyRevenue * 0.7) suggestions.push('Audit operational costs — identify fixed vs variable expenses to improve unit economics at scale.');
    if (marketSize !== 'large') suggestions.push('Expand total addressable market by identifying adjacent customer segments or geographic markets.');
    if (competition === 'high') suggestions.push('Invest in differentiation through unique product features, superior UX, or niche market specialization.');
    if (breakEvenMonths > 12) suggestions.push('Accelerate customer acquisition with performance marketing to compress the break-even timeline.');
    suggestions.push('Build 6-month cash reserves as operational runway to navigate market uncertainty confidently.');

    return { strengths: strengths.slice(0, 2), weaknesses: weaknesses.slice(0, 2), suggestions: suggestions.slice(0, 2) };
}

export function formatCurrency(value) {
    if (Math.abs(value) >= 1000000) return `$${(value / 1000000).toFixed(1)}M`;
    if (Math.abs(value) >= 1000) return `$${(value / 1000).toFixed(1)}K`;
    return `$${value.toLocaleString()}`;
}
