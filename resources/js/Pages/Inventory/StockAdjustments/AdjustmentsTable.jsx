import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, FileCheck } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    approved: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function AdjustmentsTable({ adjustments = [] }) {
    if (adjustments.length === 0) {
        return (
            <div className="card p-6 text-center">
                <FileCheck className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No stock adjustments found</p>
                <p className="text-sm text-gray-400 mt-1">Create your first adjustment to get started</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Adjustment No</th>
                        <th className="table-th">Store</th>
                        <th className="table-th">Date</th>
                        <th className="table-th">Reason</th>
                        <th className="table-th">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {adjustments.map((adjustment) => {
                        const statusConfig = STATUS_CONFIG[adjustment.status] || STATUS_CONFIG.draft;
                        return (
                            <tr key={adjustment.id} className="table-row-hover">
                                <td className="table-td">
                                    <Link href={route('inventory.stock-adjustments.show', adjustment.id)} className="font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                                        {adjustment.adjustment_no}
                                    </Link>
                                </td>
                                <td className="table-td text-sm text-gray-900 dark:text-white">{adjustment.store?.name || '—'}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(adjustment.adjustment_date)}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate" title={adjustment.reason}>{adjustment.reason || '—'}</td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusConfig.cls}`}>
                                        {statusConfig.label}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <Link href={route('inventory.stock-adjustments.show', adjustment.id)}>
                                        <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                            <Eye className="w-4 h-4" />
                                        </Button>
                                    </Link>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}