import React from 'react';
import { Edit3, Trash2, BookOpen } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

export default function AccountsTable({ accounts = [], onEdit, onDelete, onStatus }) {
    if (accounts.length === 0) {
        return (
            <div className="card p-6 text-center">
                <BookOpen className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No accounts found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">Code</th>
                        <th className="table-th text-left">Name</th>
                        <th className="table-th text-left">Group</th>
                        <th className="table-th text-right">Opening Balance</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {accounts.map((a) => (
                        <tr key={a.id} className="table-row-hover">
                            <td className="table-td font-mono font-medium text-gray-900 dark:text-white">
                                {a.code}
                            </td>
                            <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                <BookOpen className="w-4 h-4 text-blue-600" />
                                {a.name}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {a.group?.name || 'N/A'}
                            </td>
                            <td className="table-td text-right font-mono">
                                Rs. {fmtMoney(a.opening_balance)}
                            </td>
                            <td className="table-td text-center">
                                <button
                                    onClick={() => onStatus(a.id, a.is_active)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        a.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            a.is_active ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </td>
                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(a)}
                                        className="text-amber-600 border-amber-200"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onDelete(a.id)}
                                        className="text-red-600 border-red-200"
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
    );
}