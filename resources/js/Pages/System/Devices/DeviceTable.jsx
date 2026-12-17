import React from 'react';
import { Link, router } from '@inertiajs/react';
import { Monitor, Edit3, Trash2, Wifi, WifiOff } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function DeviceTable({ devices, deviceTypes, onEdit, onDelete, onToggleStatus }) {
    const getTypeBadge = (t) => {
        const styles = {
            pos: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
            kds: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            printer: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            tablet: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        };
        return styles[t] || 'bg-gray-100 text-gray-700';
    };

    if (devices.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Monitor className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No devices found</p>
                <p className="text-sm text-gray-400 mt-1">Register your first device to get started</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Device</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Branch</th>
                            <th className="table-th">Status</th>
                            <th className="table-th">Last Seen</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {devices.map((d) => (
                            <tr key={d.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <Monitor className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{d.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">{d.device_id}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getTypeBadge(d.type)}`}>
                                        <Monitor className="w-3.5 h-3.5" />
                                        {d.type}
                                    </span>
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{d.branch || '—'}</td>
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => onToggleStatus(d.id, d.is_active)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${d.is_active ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${d.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                        </button>
                                        {d.is_online ? (
                                            <span className="inline-flex items-center gap-1 text-xs text-primary-600 dark:text-primary-400">
                                                <Wifi className="w-3 h-3" /> Online
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center gap-1 text-xs text-gray-500">
                                                <WifiOff className="w-3 h-3" /> Offline
                                            </span>
                                        )}
                                    </div>
                                </td>
                                <td className="table-td">
                                    <div className="text-sm">
                                        <div className="font-medium text-gray-900 dark:text-white">{d.last_seen_at || 'Never'}</div>
                                        {d.last_seen_exact && (
                                            <div className="text-xs text-gray-500 dark:text-gray-400">{d.last_seen_exact}</div>
                                        )}
                                    </div>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onEdit(d)}
                                            className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onDelete(d)}
                                            className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}