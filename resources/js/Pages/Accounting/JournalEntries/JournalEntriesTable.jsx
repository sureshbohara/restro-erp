import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, Trash2, CheckCircle, XCircle, FileText } from 'lucide-react';
import { formatDisplayDate } from '@/Utils/date'; 

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const getStatusBadge = (status) => {
    const styles = {
        draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        posted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
        void: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    };
    
    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[status] || styles.draft}`}>
            {status}
        </span>
    );
};

export default function JournalEntriesTable({ entries = [] }) {
    if (entries.length === 0) {
        return (
            <div className="card p-6 text-center">
                <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No journal entries found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">Entry No</th>
                        <th className="table-th text-left">Date</th>
                        <th className="table-th text-left">Branch</th>
                        <th className="table-th text-left">Period</th>
                        <th className="table-th text-right">Amount</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {entries.map((entry) => {
                        // ⭐ 2. Amount calculate गर्ने (lines load भएको छ भने)
                        const totalAmount = entry.lines?.reduce((sum, line) => sum + Number(line.debit || 0), 0) || 0;

                        return (
                            <tr key={entry.id} className="table-row-hover">
                                <td className="table-td font-medium text-emerald-700 dark:text-emerald-400">
                                    {entry.entry_no}
                                </td>

                                {/* ⭐ 3. formatDisplayDate प्रयोग गर्ने */}
                                <td className="table-td text-gray-600 dark:text-gray-300">
                                    {formatDisplayDate(entry.entry_date)}
                                </td>

                                <td className="table-td text-gray-600 dark:text-gray-300">
                                    {entry.branch?.name || 'N/A'}
                                </td>

                                <td className="table-td text-gray-600 dark:text-gray-300">
                                    {entry.financial_period?.name || 'N/A'}
                                </td>

                                {/* ⭐ 4. Calculate गरेको totalAmount देखाउने */}
                                <td className="table-td text-right font-mono font-medium">
                                    Rs. {fmtMoney(totalAmount)}
                                </td>

                                <td className="table-td text-center">
                                    {getStatusBadge(entry.status)}
                                </td>

                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link
                                            href={route('accounting.journal-entries.show', entry.id)}
                                            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-colors"
                                            title="View"
                                        >
                                            <Eye className="w-4 h-4" />
                                        </Link>
                                        
                                        {entry.status === 'draft' && (
                                            <>
                                                <Link
                                                    href={route('accounting.journal-entries.post', entry.id)}
                                                    method="post"
                                                    as="button"
                                                    className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-md transition-colors"
                                                    title="Post"
                                                >
                                                    <CheckCircle className="w-4 h-4" />
                                                </Link>
                                                <Link
                                                    href={route('accounting.journal-entries.destroy', entry.id)}
                                                    method="delete"
                                                    as="button"
                                                    className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                                    title="Delete"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Link>
                                            </>
                                        )}

                                        {entry.status === 'posted' && (
                                            <Link
                                                href={route('accounting.journal-entries.void', entry.id)}
                                                method="post"
                                                as="button"
                                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-colors"
                                                title="Void"
                                            >
                                                <XCircle className="w-4 h-4" />
                                            </Link>
                                        )}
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