import React from 'react';
import { MapPin, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function LocationsTable({ locations = [], onEdit, onDelete, onStatus }) {
    const getTypeBadge = (t) => {
        const styles = {
            province: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            district: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            municipality: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
            ward: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
            city: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
            warehouse: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
            port: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
        };
        return styles[t] || 'bg-gray-100 text-gray-700';
    };

    if (locations.length === 0) {
        return (
            <div className="card p-6 text-center">
                <MapPin className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No locations found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first location to get started</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Location Name</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Parent</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {locations.map((loc) => (
                            <tr key={loc.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900 dark:text-white">{loc.name}</span>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">
                                    {loc.code || '—'}
                                </td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getTypeBadge(loc.type)}`}>
                                        {loc.type}
                                    </span>
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                    {loc.parent || '—'}
                                </td>
                                <td className="table-td">
                                    <button
                                        onClick={() => onStatus(loc.id, loc.is_active)}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                            loc.is_active ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
                                        }`}
                                    >
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            loc.is_active ? 'translate-x-6' : 'translate-x-1'
                                        }`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onEdit(loc)}
                                            className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onDelete(loc)}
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