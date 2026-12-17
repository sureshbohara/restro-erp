import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, Edit3, ArrowLeftRight } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    in_transit: { label: 'In Transit', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    received: { label: 'Received', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function TransfersTable({ transfers = [], onEdit }) {
    if (transfers.length === 0) {
        return (
            <div className="card p-6 text-center">
                <ArrowLeftRight className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No stock transfers found</p>
                <p className="text-sm text-gray-400 mt-1">Create your first transfer to get started</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Transfer No</th>
                        <th className="table-th">From Store</th>
                        <th className="table-th">To Store</th>
                        <th className="table-th">Date</th>
                        <th className="table-th">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {transfers.map((transfer) => {
                        const statusConfig = STATUS_CONFIG[transfer.status] || STATUS_CONFIG.draft;
                        return (
                            <tr key={transfer.id} className="table-row-hover">
                                <td className="table-td">
                                    <Link href={route('inventory.stock-transfers.show', transfer.id)} className="font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                        {transfer.transfer_no}
                                    </Link>
                                </td>
                                <td className="table-td text-sm text-gray-900 dark:text-white">{transfer.from_store?.name || '—'}</td>
                                <td className="table-td text-sm text-gray-900 dark:text-white">{transfer.to_store?.name || '—'}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(transfer.transfer_date)}</td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusConfig.cls}`}>
                                        {statusConfig.label}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('inventory.stock-transfers.show', transfer.id)}>
                                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                <Eye className="w-4 h-4" />
                                            </Button>
                                        </Link>
                                        {transfer.status === 'draft' && onEdit && (
                                            <Button variant="outline" size="sm" onClick={() => onEdit(transfer)} className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                                                <Edit3 className="w-4 h-4" />
                                            </Button>
                                        )}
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