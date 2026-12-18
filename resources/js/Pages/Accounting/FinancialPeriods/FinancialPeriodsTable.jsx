import React from 'react';
import { Edit3, Trash2, Lock, Unlock, Calendar } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatDateTime } from '@/Utils/date'; 

const getStatusBadge = (status) => {
    const styles = {
        open: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
        closed: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    };

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status] || styles.open}`}>
            {status}
        </span>
    );
};

export default function FinancialPeriodsTable({ periods = [], onEdit, onDelete, onClose, onReopen }) {
    if (periods.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Calendar className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No financial periods found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">Name</th>
                        <th className="table-th text-left">Branch</th>
                        <th className="table-th text-left">Start Date</th>
                        <th className="table-th text-left">End Date</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-left">Closed By</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {periods.map((p) => (
                        <tr key={p.id} className="table-row-hover">
                            <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                <Calendar className="w-4 h-4 text-emerald-600" />
                                {p.name}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {p.branch?.name || 'N/A'}
                            </td>
                            
           
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {formatDisplayDate(p.start_date)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {formatDisplayDate(p.end_date)}
                            </td>
                            
                            <td className="table-td text-center">
                                {getStatusBadge(p.status)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {p.closed_by ? (
                                    <div>
                                        <p className="text-sm">{p.closed_by.name}</p>
                                        <p className="text-xs text-gray-500">
                                            {formatDateTime(p.closed_at)}
                                        </p>
                                    </div>
                                ) : '-'}
                            </td>
                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    {p.status === 'open' && (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onEdit(p)}
                                                className="text-amber-600 border-amber-200"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onClose(p.id)}
                                                className="text-red-600 border-red-200"
                                                title="Close Period"
                                            >
                                                <Lock className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onDelete(p.id)}
                                                className="text-red-600 border-red-200"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </>
                                    )}

                                    {p.status === 'closed' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onReopen(p.id)}
                                            className="text-emerald-600 border-emerald-200"
                                            title="Reopen Period"
                                        >
                                            <Unlock className="w-3.5 h-3.5" />
                                        </Button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}