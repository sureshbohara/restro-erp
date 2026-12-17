import React from 'react';
import { TrendingUp, TrendingDown, Clock, Settings } from 'lucide-react';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtPoints = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 });

const TYPE_CONFIG = {
    earned: { label: 'Earned', icon: TrendingUp, cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    redeemed: { label: 'Redeemed', icon: TrendingDown, cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    adjusted: { label: 'Adjusted', icon: Settings, cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    expired: { label: 'Expired', icon: Clock, cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

export default function LoyaltyPointsTable({ transactions = [] }) {
    if (transactions.length === 0) return <div className="card p-6 text-center"><p className="text-gray-500">No point transactions found</p></div>;

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Date</th>
                        <th className="table-th">Customer</th>
                        <th className="table-th">Type</th>
                        <th className="table-th text-right">Points</th>
                        <th className="table-th">Remarks</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {transactions.map((tx) => {
                        const config = TYPE_CONFIG[tx.type] || TYPE_CONFIG.earned;
                        const Icon = config.icon;
                        return (
                            <tr key={tx.id} className="table-row-hover">
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(tx.created_at)}</td>
                                <td className="table-td font-medium text-gray-900 dark:text-white text-sm">{tx.customer?.name || 'Unknown'}</td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.cls}`}>
                                        <Icon className="w-3 h-3" /> {config.label}
                                    </span>
                                </td>
                                <td className={`table-td text-right font-mono font-semibold ${tx.type === 'earned' ? 'text-emerald-600' : 'text-red-600'}`}>
                                    {tx.type === 'earned' ? '+' : '-'} {fmtPoints(tx.points)} pts
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">{tx.remarks || '—'}</td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}