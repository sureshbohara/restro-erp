
import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, Edit3, Trash2, Mail, Phone } from 'lucide-react';

import Button from '@/Components/Shared/Button';

import {
    formatCurrency,
    formatNumber,
} from '@/Utils/date';

export default function CustomersTable({
    customers = [],
    onEdit,
    onDelete,
    onStatus,
}) {
    if (customers.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No customers found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Code</th>
                        <th className="table-th">Name & Contact</th>
                        <th className="table-th">Tier</th>
                        <th className="table-th text-right">Points</th>
                        <th className="table-th text-right">Wallet</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>

                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {customers.map((customer) => (
                        <tr
                            key={customer.id}
                            className="table-row-hover"
                        >
                            <td className="table-td font-mono text-xs">
                                {customer.code}
                            </td>

                            <td className="table-td">
                                <p className="font-medium text-gray-900 dark:text-white text-sm">
                                    {customer.name}
                                </p>

                                <p className="text-[10px] text-gray-500 flex items-center gap-1">
                                    <Phone className="w-3 h-3" />
                                    {customer.phone}
                                </p>

                                {customer.email && (
                                    <p className="text-[10px] text-gray-500 flex items-center gap-1">
                                        <Mail className="w-3 h-3" />
                                        {customer.email}
                                    </p>
                                )}
                            </td>

                            <td className="table-td">
                                {customer.membership_tier ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                        {customer.membership_tier.name}
                                    </span>
                                ) : (
                                    <span className="text-gray-400 text-xs">
                                        —
                                    </span>
                                )}
                            </td>

                            <td className="table-td text-right font-mono font-semibold text-purple-600 dark:text-purple-400">
                                {formatNumber(customer.loyalty_points)}
                            </td>

                            <td className="table-td text-right font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                                {formatCurrency(customer.wallet_balance)}
                            </td>

                            <td className="table-td text-center">
                                <button
                                    type="button"
                                    onClick={() =>
                                        onStatus(
                                            customer.id,
                                            customer.is_active
                                        )
                                    }
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        customer.is_active
                                            ? 'bg-emerald-600'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            customer.is_active
                                                ? 'translate-x-6'
                                                : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </td>

                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Link
                                        href={route(
                                            'crm.customers.show',
                                            customer.id
                                        )}
                                    >
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="text-blue-600 border-blue-200"
                                        >
                                            <Eye className="w-3.5 h-3.5" />
                                        </Button>
                                    </Link>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(customer)}
                                        className="text-amber-600 border-amber-200"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                    </Button>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onDelete(customer.id)}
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
