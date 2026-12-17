import React from 'react';
import { Building2, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function StoreTable({ stores = [], onEdit, onDelete, onStatus }) {
    if (stores.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No stores found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first store to get started</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[700px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Code</th>
                        <th className="table-th">Name</th>
                        <th className="table-th">Type</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {stores.map((store) => (
                        <tr key={store.id} className="table-row-hover">
                            <td className="table-td font-mono font-semibold text-gray-900 dark:text-white">{store.code}</td>
                            <td className="table-td font-medium text-gray-900 dark:text-white">{store.name}</td>
                            <td className="table-td capitalize text-sm text-gray-600 dark:text-gray-300">{store.type}</td>
                            <td className="table-td text-center">
                                <button
                                    onClick={() => onStatus(store.id, store.is_active)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${store.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                >
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${store.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                </button>
                            </td>
                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Button variant="outline" size="sm" onClick={() => onEdit(store)} className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                                        <Edit3 className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button variant="outline" size="sm" onClick={() => onDelete(store.id)} className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20">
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