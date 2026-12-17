import React from 'react';
import { router } from '@inertiajs/react'; 
import { RefreshCw } from 'lucide-react';

const STATUS_CONFIG = {
    available: { label: 'Available', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    busy: { label: 'Busy', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    offline: { label: 'Offline', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

export default function RidersTable({ riders = [] }) {
    if (riders.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No riders found</p>
            </div>
        );
    }

    const handleStatusChange = (riderId, currentStatus) => {
        const nextStatus = currentStatus === 'available' 
            ? 'busy' 
            : currentStatus === 'busy' 
                ? 'offline' 
                : 'available';
        
        if (window.confirm(`Change rider status to "${nextStatus}"?`)) {
            router.post(
                route('delivery.riders.status', riderId),
                { status: nextStatus },
                { preserveScroll: true }
            );
        }
    };

    const getNextStatusLabel = (currentStatus) => {
        return currentStatus === 'available' 
            ? 'Set Busy' 
            : currentStatus === 'busy' 
                ? 'Set Offline' 
                : 'Set Available';
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Name</th>
                        <th className="table-th">Phone</th>
                        <th className="table-th">Vehicle No</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Quick Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {riders.map((r) => {
                        const config = STATUS_CONFIG[r.status] || STATUS_CONFIG.offline;
                        return (
                            <tr key={r.id} className="table-row-hover">


                                <td className="table-td gap-2">
                                     {r.name}
                                </td>


                                <td className="table-td gap-1">
                                  {r.phone}
                                </td>


                                <td className="table-td text-sm font-mono text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                    {r.vehicle_no || '—'}
                                </td>
                                <td className="table-td text-center">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium capitalize ${config.cls}`}>
                                        {config.label}
                                    </span>
                                </td>
                                <td className="table-td text-right">
                                    <button
                                        onClick={() => handleStatusChange(r.id, r.status)}
                                        className="inline-flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg border border-blue-200 text-blue-600 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-900/20 transition-colors"
                                    >
                                        <RefreshCw className="w-3 h-3" />
                                        {getNextStatusLabel(r.status)}
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}