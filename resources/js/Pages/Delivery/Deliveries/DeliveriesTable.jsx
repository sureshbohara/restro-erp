import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, UserCheck, Clock } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending: { label: 'Pending', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    assigned: { label: 'Assigned', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    on_way: { label: 'On Way', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    delivered: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export default function DeliveriesTable({ deliveries = [], onAssign }) {
    if (deliveries.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No deliveries found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Order ID</th>
                        <th className="table-th">Receiver</th>
                        <th className="table-th">Address</th>
                        <th className="table-th">Rider</th>
                        <th className="table-th">Dispatched</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {deliveries.map((d) => {
                        const config = STATUS_CONFIG[d.status] || STATUS_CONFIG.pending;
                        return (
                            <tr key={d.id} className="table-row-hover">


                                <td className="table-td font-mono text-xs text-blue-600 dark:text-blue-400">
                                    #{d.order_id}
                                </td>

                                <td className="table-td font-medium text-gray-900 dark:text-white text-sm">
                                    {d.receiver_name}
                                    <p className="text-[10px] text-gray-500">{d.receiver_phone}</p>
                                </td>

                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">
                                    {d.delivery_address}
                                </td>

                                <td className="table-td text-sm text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                    <UserCheck className="w-3 h-3" /> {d.rider?.name || 'Unassigned'} |
                                    <Clock className="w-3 h-3" /> {fmtDate(d.dispatched_at)}
                                </td>



                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.cls}`}>
                                        {config.label}
                                    </span>
                                </td>

                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {d.status === 'pending' && (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onAssign(d)}
                                                className="text-blue-600 border-blue-200"
                                            >
                                                <UserCheck className="w-3.5 h-3.5 mr-1" /> Assign
                                            </Button>
                                        )}
                                        <Link href={route('delivery.deliveries.show', d.id)}>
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