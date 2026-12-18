import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { 
    ArrowLeft, 
    CheckCircle, 
    XCircle, 
    FileSpreadsheet, 
    Calendar, 
    User, 
    Building2, 
    Clock,
    ExternalLink
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatDisplayDate, formatDateTime } from '@/Utils/date';
const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
});

const getStatusBadge = (status) => {
    const styles = {
        draft: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        posted: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
        void: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
    };
    
    return (
        <span className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${styles[status] || styles.draft}`}>
            {status}
        </span>
    );
};

export default function JournalEntryShow({ entry }) {
    const totals = entry.lines.reduce(
        (acc, line) => {
            acc.debit += Number(line.debit) || 0;
            acc.credit += Number(line.credit) || 0;
            return acc;
        },
        { debit: 0, credit: 0 }
    );

    const handlePost = () => {
        if (window.confirm('Are you sure you want to post this journal entry? This action cannot be undone.')) {
            router.post(route('accounting.journal-entries.post', entry.id), {
                preserveScroll: true,
            });
        }
    };

    const handleVoid = () => {
        if (window.confirm('Are you sure you want to void this journal entry? This will reverse the accounting impact.')) {
            router.post(route('accounting.journal-entries.void', entry.id), {
                preserveScroll: true,
            });
        }
    };

    const getReferenceLink = () => {
        if (!entry.reference_type || !entry.reference_id) return null;

        const referenceMap = {
            'App\\Models\\Accounting\\Expense': {
                label: 'View Expense',
                route: 'accounting.expenses.show',
            },
        };

        const ref = referenceMap[entry.reference_type];
        if (!ref) return null;

        return (
            <Link
                href={route(ref.route, entry.reference_id)}
                className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 dark:hover:text-emerald-300 text-sm font-medium"
            >
                <ExternalLink className="w-4 h-4" />
                {ref.label}
            </Link>
        );
    };

    return (
        <AppLayout>
            <Head title={`Journal Entry - ${entry.entry_no}`} />
            
            <div className="space-y-3">
          
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Journal Entry Details"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Journal Entries', href: route('accounting.journal-entries.index') },
                            { label: entry.entry_no },
                        ]}
                    />
                    <div className="flex gap-3">
                        <Button 
                            variant="secondary" 
                            onClick={() => router.visit(route('accounting.journal-entries.index'))}
                        >
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>

                        {entry.status === 'draft' && (
                            <>
                                <Button 
                                    variant="outline" 
                                    onClick={() => router.visit(route('accounting.journal-entries.edit', entry.id))}
                                >
                                    Edit
                                </Button>
                                <Button variant="primary" onClick={handlePost}>
                                    <CheckCircle className="w-4 h-4 mr-1.5" /> Post Entry
                                </Button>
                            </>
                        )}

                        {entry.status === 'posted' && (
                            <Button variant="danger" onClick={handleVoid}>
                                <XCircle className="w-4 h-4 mr-1.5" /> Void Entry
                            </Button>
                        )}
                    </div>
                </div>

                {/* Entry Header Card */}
                <div className="card p-6">
                    <div className="flex items-start justify-between mb-6">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                                {entry.entry_no}
                            </h2>
                            <div className="mt-2">
                                {getStatusBadge(entry.status)}
                            </div>
                        </div>
                        {getReferenceLink()}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="flex items-start gap-3">
                            <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Entry Date</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {formatDisplayDate(entry.entry_date)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Building2 className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Branch</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {entry.branch?.name || 'N/A'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Clock className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Financial Period</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {entry.financial_period?.name || 'N/A'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <User className="w-5 h-5 text-gray-400 mt-0.5" />
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Created By</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                    {entry.creator?.name || 'System'}
                                </p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                     {formatDateTime(entry.created_at)}
                                </p>
                            </div>
                        </div>
                    </div>

                    {entry.description && (
                        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Description</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                {entry.description}
                            </p>
                        </div>
                    )}

                    {entry.status === 'posted' && entry.poster && (
                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Posted By</p>
                            <p className="text-sm text-gray-700 dark:text-gray-300">
                                {entry.poster.name} on {formatDateTime(entry.posted_at)}
                            </p>
                        </div>
                    )}
                </div>

          
                <div className="card p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                        Entry Lines
                    </h3>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                                <tr>
                                    <th className="table-th text-left w-2/5">Account</th>
                                    <th className="table-th text-right w-1/5">Debit (Rs.)</th>
                                    <th className="table-th text-right w-1/5">Credit (Rs.)</th>
                                    <th className="table-th text-left w-1/5">Description</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {entry.lines.map((line, index) => (
                                    <tr key={index} className="table-row-hover">
                                        <td className="table-td">
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white">
                                                    {line.account?.name || 'N/A'}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {line.account?.code} - {line.account?.group?.name}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="table-td text-right font-mono">
                                            {Number(line.debit) > 0 ? fmtMoney(line.debit) : '-'}
                                        </td>
                                        <td className="table-td text-right font-mono">
                                            {Number(line.credit) > 0 ? fmtMoney(line.credit) : '-'}
                                        </td>
                                        <td className="table-td text-gray-600 dark:text-gray-300">
                                            {line.description || '-'}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-emerald-50 dark:bg-emerald-900/20 border-t-2 border-emerald-200 dark:border-emerald-800 font-semibold">
                                <tr>
                                    <td className="table-td p-3 text-right text-emerald-800 dark:text-emerald-300">
                                        Totals:
                                    </td>
                                    <td className="table-td p-3 text-right font-mono text-emerald-700 dark:text-emerald-400">
                                        {fmtMoney(totals.debit)}
                                    </td>
                                    <td className="table-td p-3 text-right font-mono text-emerald-700 dark:text-emerald-400">
                                        {fmtMoney(totals.credit)}
                                    </td>
                                    <td className="table-td p-3"></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}