import React from 'react';
import { router } from '@inertiajs/react';
import { CalendarDays, PlayCircle } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    processing: { label: 'Processing', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    completed: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export default function ScheduledOrdersTable({ orders = [] }) {
    if (orders.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No scheduled orders found</p>
            </div>
        );
    }

    const handleProcess = (id) => {
        if (window.confirm('Start processing this scheduled order?')) {
            router.post(route('online.scheduled-orders.process', id), {}, { preserveScroll: true });
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Order ID</th>
                        <th className="table-th">Scheduled For</th>
                        <th className="table-th">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {orders.map((o) => {
                        const config = STATUS_CONFIG[o.status] || STATUS_CONFIG.pending;
                        return (
                            <tr key={o.id} className="table-row-hover">
                                <td className="table-td font-mono text-xs text-blue-600 dark:text-blue-400">
                                    #{o.order_id}
                                </td>
                                <td className="table-td text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                    <CalendarDays className="w-3 h-3" /> {fmtDate(o.scheduled_at)}
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.cls}`}>
                                        {config.label}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    {o.status === 'pending' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleProcess(o.id)}
                                            className="text-blue-600 border-blue-200"
                                        >
                                            <PlayCircle className="w-3.5 h-3.5 mr-1" /> Process
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}