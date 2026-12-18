import React from 'react';
import { Edit3, Trash2, Building2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function BankAccountsTable({ bankAccounts = [], onEdit, onDelete, onStatus }) {
    if (bankAccounts.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Building2 className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No bank accounts found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">Bank Name</th>
                        <th className="table-th text-left">Account Number</th>
                        <th className="table-th text-left">Account Holder</th>
                        <th className="table-th text-left">GL Account</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {bankAccounts.map((ba) => (
                        <tr key={ba.id} className="table-row-hover">
                            <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                <Building2 className="w-4 h-4 text-blue-600" />
                                {ba.bank_name}
                            </td>
                            <td className="table-td font-mono text-gray-600 dark:text-gray-300">
                                {ba.account_number}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {ba.account_holder_name}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {ba.account?.name || 'N/A'}
                            </td>
                            <td className="table-td text-center">
                                <button
                                    onClick={() => onStatus(ba.id, ba.is_active)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        ba.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            ba.is_active ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </td>
                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(ba)}
                                        className="text-amber-600 border-amber-200"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onDelete(ba.id)}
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