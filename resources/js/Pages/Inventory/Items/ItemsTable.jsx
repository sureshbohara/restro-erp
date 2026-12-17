import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, Edit3, Trash2, AlertTriangle, ShoppingBag } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export default function ItemsTable({ items = [], onEdit, onDelete, onStatus }) {
    if (items.length === 0) {
        return (
            <div className="card p-6 text-center">
                <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No items found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first item to get started</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">SKU</th>
                        <th className="table-th">Name</th>
                        <th className="table-th">Category</th>
                        <th className="table-th text-right">Avg. Cost</th>
                        <th className="table-th text-right">Reorder Level</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {items.map((item) => {
                        const isLow = Number(item.current_stock || 0) <= Number(item.reorder_level || 0);
                        return (
                            <tr key={item.id} className="table-row-hover">
                                <td className="table-td font-mono text-xs text-gray-700 dark:text-gray-300">{item.sku}</td>
                                <td className="table-td">
                                    <p className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</p>
                                    {isLow && (
                                        <span className="inline-flex items-center gap-1 text-[10px] text-red-600 dark:text-red-400 mt-0.5">
                                            <AlertTriangle className="w-3 h-3" /> Low Stock
                                        </span>
                                    )}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{item.category || '—'}</td>
                                <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">Rs. {fmtMoney(item.average_cost)}</td>
                                <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">{fmtNum(item.reorder_level)}</td>
                                <td className="table-td text-center">
                                    <button
                                        onClick={() => onStatus(item.id, item.is_active)}
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${item.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                    >
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${item.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(item)} className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(item.id)} className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20">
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
    );
}