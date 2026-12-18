import React from 'react';

export default function DashboardCharts({ variant = 'area', salesTrend = [], orderTypes = [] }) {
    if (variant !== 'area') return null;

    const defaultData = [3.0, 4.0, 3.0, 3.9, 4.2, 5.0, 4.1];
    const normalized = (salesTrend || []).map((d, i) => ({
        label: d.date || d.label || `Day ${i + 1}`,
        value: Number(d.sales ?? d.total ?? d.amount ?? d.value ?? 0),
    }));
    const hasReal = normalized.length > 0;
    const rawValues = hasReal ? normalized.map((n) => n.value) : defaultData;
    const labels = hasReal ? normalized.map((n) => n.label) : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

    const maxRaw = Math.max(...rawValues, 1);
    const useLakh = maxRaw >= 100000;
    const values = useLakh ? rawValues.map((v) => v / 100000) : rawValues;

    const W = 560, H = 200;
    const padL = 36, padR = 16, padT = 14, padB = 26;
    const chartW = W - padL - padR;
    const chartH = H - padT - padB;

    const maxVal = Math.max(...values, 1);
    const yMax = maxVal * 1.15;
    const stepX = chartW / Math.max(values.length - 1, 1);
    const coords = values.map((v, i) => [padL + i * stepX, padT + chartH - (v / yMax) * chartH]);

    const buildPath = (c) => {
        let d = `M ${c[0][0]},${c[0][1]}`;
        for (let i = 0; i < c.length - 1; i++) {
            const [x1, y1] = c[i];
            const [x2, y2] = c[i + 1];
            const cx = (x1 + x2) / 2;
            d += ` C ${cx},${y1} ${cx},${y2} ${x2},${y2}`;
        }
        return d;
    };
    const linePath = buildPath(coords);
    const areaPath = `${linePath} L ${coords[coords.length - 1][0]},${padT + chartH} L ${coords[0][0]},${padT + chartH} Z`;

    const yTicks = 5;
    const yLabels = Array.from({ length: yTicks + 1 }, (_, i) => {
        const val = (yMax / yTicks) * i;
        return useLakh ? val.toFixed(0) + 'L' : val.toFixed(0);
    });
    const labelStep = labels.length > 7 ? Math.ceil(labels.length / 7) : 1;

    /* ---- PRIMARY TEAL color (app.css ko --color-primary-500) ---- */
    const COLOR = '#14b8a6';

    return (
        <div className="w-full">
            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" style={{ maxHeight: 220 }}>
                <defs>
                    <linearGradient id="revArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={COLOR} stopOpacity="0.32" />
                        <stop offset="100%" stopColor={COLOR} stopOpacity="0.02" />
                    </linearGradient>
                </defs>
                {Array.from({ length: yTicks + 1 }).map((_, i) => {
                    const y = padT + chartH - (chartH / yTicks) * i;
                    return (
                        <g key={i}>
                            <line x1={padL} y1={y} x2={W - padR} y2={y} stroke="#e5e7eb" strokeWidth="1" className="dark:stroke-slate-700" opacity={i === 0 ? 1 : 0.55} />
                            <text x={padL - 8} y={y + 3} textAnchor="end" fontSize="10" fill="#9ca3af">{yLabels[i]}</text>
                        </g>
                    );
                })}
                <path d={areaPath} fill="url(#revArea)" />
                <path d={linePath} fill="none" stroke={COLOR} strokeWidth="2.4" strokeLinecap="round" />
                {coords.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" fill="#fff" stroke={COLOR} strokeWidth="2.4" />)}
                {labels.map((lbl, i) => {
                    if (i % labelStep !== 0 && i !== labels.length - 1) return null;
                    return <text key={i} x={padL + i * stepX} y={H - 6} textAnchor="middle" fontSize="10" fill="#9ca3af">{lbl}</text>;
                })}
            </svg>
        </div>
    );
}