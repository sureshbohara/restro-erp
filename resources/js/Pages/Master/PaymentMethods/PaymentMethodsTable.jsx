import React from 'react';
import { CreditCard, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function PaymentMethodsTable({ paymentMethods = [], onEdit, onDelete, onStatus }) {
    if (paymentMethods.length === 0) {
        return (
            <div className="card p-6 text-center">
                <CreditCard className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No payment methods found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first payment method to get started</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[700px]">
                    <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Name</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Requires Reference</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {paymentMethods.map((m) => (
                            <tr key={m.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <CreditCard className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900 dark:text-white">{m.name}</span>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-primary-600 font-bold uppercase">{m.code}</td>
                                <td className="table-td">
                                    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${m.requires_reference ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>
                                        {m.requires_reference ? 'Yes' : 'No'}
                                    </span>
                                </td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(m.id, m.is_active)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${m.is_active ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${m.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(m)} className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"><Edit3 className="w-3.5 h-3.5" /></Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(m)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-3.5 h-3.5" /></Button>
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