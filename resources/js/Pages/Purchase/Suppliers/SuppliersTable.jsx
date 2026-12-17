import React from 'react';
import { Store, Phone, Mail, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function SuppliersTable({ suppliers = [], onEdit, onDelete, onStatus }) {
    if (suppliers.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Store className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
                    No suppliers found
                </p>
                <p className="text-sm text-gray-400 mt-1">
                    Add your first supplier to get started
                </p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Code</th>
                            <th className="table-th">Name</th>
                            <th className="table-th">Contact Person</th>
                            <th className="table-th">Phone</th>
                            <th className="table-th">PAN/VAT</th>
                            <th className="table-th text-center">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {suppliers.map((s) => {
                            const isActive = Boolean(s.status);

                            return (
                                <tr key={s.id} className="table-row-hover">
                                    <td className="table-td">
                                        <span className="font-mono font-semibold text-gray-900 dark:text-white">
                                            {s.code || '—'}
                                        </span>
                                    </td>
                                    <td className="table-td">
                                        <p className="font-medium text-gray-900 dark:text-white text-sm">
                                            {s.name}
                                        </p>
                                        {s.email && (
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-1 mt-0.5">
                                                <Mail className="w-3 h-3" /> {s.email}
                                            </p>
                                        )}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {s.contact_person || '—'}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                        {s.phone ? (
                                            <span className="flex items-center gap-1">
                                                <Phone className="w-3 h-3" /> {s.phone}
                                            </span>
                                        ) : (
                                            '—'
                                        )}
                                    </td>
                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300 font-mono">
                                        {s.pan_vat_no || '—'}
                                    </td>
                                    <td className="table-td text-center">
                                        <button
                                            onClick={() => onStatus(s.id, isActive)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                                isActive
                                                    ? 'bg-emerald-600'
                                                    : 'bg-gray-300 dark:bg-gray-600'
                                            }`}
                                            title={isActive ? 'Click to deactivate' : 'Click to activate'}
                                        >
                                            <span
                                                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                                    isActive ? 'translate-x-6' : 'translate-x-1'
                                                }`}
                                            />
                                        </button>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onEdit(s)}
                                                className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onDelete(s)}
                                                className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}