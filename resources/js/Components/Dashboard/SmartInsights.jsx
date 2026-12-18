import React from 'react';
import { AlertTriangle, Lightbulb, TrendingUp, Trash2, ArrowRight } from 'lucide-react';
import { Link } from '@inertiajs/react';

const iconMap = {
    AlertTriangle: AlertTriangle,
    Lightbulb: Lightbulb,
    TrendingUp: TrendingUp,
    Trash2: Trash2,
};

const typeStyles = {
    warning: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300',
    info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/20 dark:border-blue-800 dark:text-blue-300',
    success: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-300',
    danger: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300',
};

export default function SmartInsights({ insights = [] }) {
    if (!insights || insights.length === 0) return null;

    return (
        <div className="card p-5 border-l-4 border-indigo-500 bg-gradient-to-br from-white to-indigo-50/30 dark:from-slate-800 dark:to-indigo-900/10">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-indigo-100 dark:bg-indigo-900/40 rounded-lg">
                    <Lightbulb className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Smart Insights</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">AI-powered recommendations based on your data</p>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {insights.map((insight, index) => {
                    const Icon = iconMap[insight.icon] || Lightbulb;
                    return (
                        <div 
                            key={index} 
                            className={`p-4 rounded-lg border flex flex-col justify-between transition-all hover:shadow-md ${typeStyles[insight.type]}`}
                        >
                            <div className="flex items-start gap-3 mb-3">
                                <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <div>
                                    <h4 className="font-semibold text-sm mb-1">{insight.title}</h4>
                                    <p className="text-xs leading-relaxed opacity-90">{insight.message}</p>
                                </div>
                            </div>
                            
                            <Link 
                                href={insight.action_link}
                                className="inline-flex items-center text-xs font-bold uppercase tracking-wide hover:underline mt-2"
                            >
                                {insight.action_text} <ArrowRight className="w-3 h-3 ml-1" />
                            </Link>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}