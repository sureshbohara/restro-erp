import React from 'react';
import { Trash2, Users, Store } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import { formatCurrency, formatDisplayDate } from '@/Utils/date';

export default function OpeningBalancesTable({ 
    balances = [], 
    customers = [], 
    suppliers = [], 
    accounts = [], 
    onDelete 
}) {
    const getPartyName = (type, id) => {
        if (type === 'customer') {
            return customers.find(c => c.id === id)?.name || 'Unknown Customer';
        }
        return suppliers.find(s => s.id === id)?.name || 'Unknown Supplier';
    };

    const getAccountName = (id) => {
        return accounts.find(a => a.id === id)?.name || 'Unknown Account';
    };

    if (balances.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No opening balances found.</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">As of Date</th>
                        <th className="table-th text-left">Branch</th>
                        <th className="table-th text-left">Party (Customer/Supplier)</th>
                        <th className="table-th text-left">GL Account</th>
                        <th className="table-th text-center">Type</th>
                        <th className="table-th text-right">Amount</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {balances.map((balance) => (
                        <tr key={balance.id} className="table-row-hover">
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {formatDisplayDate(balance.as_of_date)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {balance.branch?.name || 'N/A'} 
                            </td>
                            <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                {balance.party_type === 'customer' ? (
                                    <Users className="w-4 h-4 text-blue-600" />
                                ) : (
                                    <Store className="w-4 h-4 text-amber-600" />
                                )}
                                {getPartyName(balance.party_type, balance.party_id)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {getAccountName(balance.account_id)}
                            </td>
                            <td className="table-td text-center">
                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                                    balance.type === 'receivable' 
                                        ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300' 
                                        : 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300'
                                }`}>
                                    {balance.type}
                                </span>
                            </td>
                            <td className="table-td text-right font-mono font-medium">
                                {formatCurrency(balance.amount)}
                            </td>
                            <td className="table-td text-right">
                                <button
                                    onClick={() => onDelete(balance.id)}
                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                    title="Delete"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}