import React from 'react';
import { Wallet, ArrowUpRight, ArrowDownLeft } from 'lucide-react';

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function WalletTransactionsTable({ transactions = [] }) {
    if (transactions.length === 0) return <div className="card p-6 text-center"><p className="text-gray-500">No transactions found</p></div>;

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr><th className="table-th">Date</th><th className="table-th">Customer</th><th className="table-th">Type</th><th className="table-th text-right">Amount</th><th className="table-th text-right">Balance After</th><th className="table-th">Remarks</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {transactions.map((tx) => (
                        <tr key={tx.id} className="table-row-hover">
                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(tx.created_at)}</td>
                            <td className="table-td font-medium text-gray-900 dark:text-white text-sm">{tx.customer?.name || 'Unknown'}</td>
                            <td className="table-td">
                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${tx.type === 'credit' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                    {tx.type === 'credit' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownLeft className="w-3 h-3" />}
                                    {tx.type === 'credit' ? 'Credit' : 'Debit'}
                                </span>
                            </td>
                            <td className={`table-td text-right font-mono font-semibold ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                                {tx.type === 'credit' ? '+' : '-'} Rs. {fmtMoney(tx.amount)}
                            </td>
                            <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">Rs. {fmtMoney(tx.balance_after)}</td>
                            <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">{tx.remarks || '—'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}