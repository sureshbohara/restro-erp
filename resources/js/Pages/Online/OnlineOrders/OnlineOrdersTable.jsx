import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, CheckCircle, XCircle, Globe } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    new: { label: 'New', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    accepted: { label: 'Accepted', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    preparing: { label: 'Preparing', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    dispatched: { label: 'Dispatched', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    completed: { label: 'Completed', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

export default function OnlineOrdersTable({ orders = [], onAction }) {
    if (orders.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No online orders found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Ext. ID</th>
                        <th className="table-th">Source</th>
                        <th className="table-th">Customer</th>
                        <th className="table-th text-right">Amount</th>
                        <th className="table-th">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {orders.map((o) => {
                        const config = STATUS_CONFIG[o.status] || STATUS_CONFIG.new;
                        return (
                            <tr key={o.id} className="table-row-hover">
                                <td className="table-td font-mono text-xs text-gray-600 dark:text-gray-400">
                                    {o.external_order_id || '—'}
                                </td>
                                <td className="table-td text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                    <Globe className="w-3 h-3" /> {o.source}
                                </td>
                                <td className="table-td font-medium text-gray-900 dark:text-white text-sm">
                                    {o.customer_name}
                                    <p className="text-[10px] text-gray-500">{o.customer_phone}</p>
                                </td>
                                <td className="table-td text-right font-mono font-semibold text-gray-900 dark:text-white">
                                    Rs. {fmtMoney(o.total_amount)}
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.cls}`}>
                                        {config.label}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {o.status === 'new' && (
                                            <>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onAction(o, 'accept')}
                                                    className="text-emerald-600 border-emerald-200"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5 mr-1" /> Accept
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onAction(o, 'cancel')}
                                                    className="text-red-600 border-red-200"
                                                >
                                                    <XCircle className="w-3.5 h-3.5 mr-1" /> Cancel
                                                </Button>
                                            </>
                                        )}
                                        <Link href={route('online.online-orders.show', o.id)}>
                                            <Button variant="outline" size="sm" className="text-gray-600 border-gray-200">
                                                <Eye className="w-3.5 h-3.5" />
                                            </Button>
                                        </Link>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}