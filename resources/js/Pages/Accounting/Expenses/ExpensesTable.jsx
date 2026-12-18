import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, Edit3, Trash2, CheckCircle, XCircle, Banknote } from 'lucide-react';
import Button from '@/Components/Shared/Button';
import { formatCurrency, formatDisplayDate } from '@/Utils/date';

const getStatusBadge = (status) => {
    const styles = {
        pending: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
        approved: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
        paid: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
        rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    };
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status] || styles.pending}`}>
            {status}
        </span>
    );
};

export default function ExpensesTable({ expenses = [], onEdit, onDelete, onApprove, onReject, onMarkPaid }) {
    if (expenses.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No expenses found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">Expense No</th>
                        <th className="table-th text-left">Date</th>
                        <th className="table-th text-left">Category</th>
                        <th className="table-th text-right">Amount</th>
                        <th className="table-th text-left">Payment Method</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {expenses.map((exp) => (
                        <tr key={exp.id} className="table-row-hover">
                            <td className="table-td font-medium text-emerald-700 dark:text-emerald-400">
                                {exp.expense_no}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {formatDisplayDate(exp.expense_date)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {exp.category?.name || 'N/A'}
                            </td>
                            <td className="table-td text-right font-mono font-medium">
                                {formatCurrency(exp.amount)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {exp.payment_method?.name || 'Cash'}
                            </td>
                            <td className="table-td text-center">
                                {getStatusBadge(exp.status)}
                            </td>
                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                                                       
                                    {exp.status === 'pending' && (
                                        <>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onEdit(exp)}
                                                className="text-amber-600 border-amber-200"
                                                title="Edit"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onDelete(exp.id)}
                                                className="text-red-600 border-red-200"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onApprove(exp.id)}
                                                className="text-blue-600 border-blue-200"
                                                title="Approve"
                                            >
                                                <CheckCircle className="w-3.5 h-3.5" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() => onReject(exp.id)}
                                                className="text-red-600 border-red-200"
                                                title="Reject"
                                            >
                                                <XCircle className="w-3.5 h-3.5" />
                                            </Button>
                                        </>
                                    )}

                                    {exp.status === 'approved' && (
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => onMarkPaid(exp.id)}
                                            className="text-emerald-600 border-emerald-200"
                                            title="Mark as Paid (Auto-JE)"
                                        >
                                            <Banknote className="w-3.5 h-3.5" />
                                        </Button>
                                    )}
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}