import React from 'react';
import { DollarSign, Edit3, Trash2, Star } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function CurrenciesTable({ currencies = [], onEdit, onDelete, onSetBase }) {
    if (currencies.length === 0) {
        return (
            <div className="card p-6 text-center">
                <DollarSign className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No currencies found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first currency to get started</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Name</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Symbol</th>
                            <th className="table-th">Exchange Rate</th>
                            <th className="table-th">Base</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {currencies.map((c) => (
                            <tr key={c.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <DollarSign className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900 dark:text-white">{c.name}</span>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-primary-600 font-bold">{c.code}</td>
                                <td className="table-td font-mono text-gray-600 dark:text-gray-300">{c.symbol}</td>
                                <td className="table-td font-mono text-gray-600 dark:text-gray-300">{c.exchange_rate}</td>
                                <td className="table-td">
                                    {c.is_base ? (
                                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400">
                                            <Star className="w-3 h-3" /> Base
                                        </span>
                                    ) : (
                                        <button
                                            onClick={() => onSetBase(c)}
                                            className="text-xs text-gray-500 hover:text-primary-600 transition-colors"
                                        >
                                            Set as Base
                                        </button>
                                    )}
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onEdit(c)}
                                            className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                        >
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onDelete(c)}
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