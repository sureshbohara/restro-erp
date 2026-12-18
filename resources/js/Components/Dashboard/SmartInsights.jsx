import React from 'react';
import { Lightbulb, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

export default function SmartInsights({ insights = [] }) {
    if (!insights || insights.length === 0) return null;

    const iconMap = {
        positive: TrendingUp, warning: AlertTriangle,
        success: CheckCircle2, info: Lightbulb,
    };
    const colorMap = {
        positive: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-500/15',
        warning:  'text-amber-600 bg-amber-50 dark:bg-amber-500/15',
        success:  'text-blue-600 bg-blue-50 dark:bg-blue-500/15',
        info:     'text-purple-600 bg-purple-50 dark:bg-purple-500/15',
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm p-4 sm:p-5">
            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                Smart Insights
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {insights.map((ins, i) => {
                    const Icon = iconMap[ins.type] || Lightbulb;
                    const cls = colorMap[ins.type] || colorMap.info;
                    return (
                        <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50/70 dark:bg-slate-900/40 border border-gray-100 dark:border-slate-700">
                            <span className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${cls}`}>
                                <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-xs font-semibold text-gray-900 dark:text-white">{ins.title}</p>
                                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">{ins.message}</p>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}