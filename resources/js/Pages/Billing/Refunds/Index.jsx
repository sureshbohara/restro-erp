import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, FileText, Eye, Filter, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending:   { label: 'Pending',   cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    approved:  { label: 'Approved',  cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    completed: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    rejected:  { label: 'Rejected',  cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function RefundsIndex({ refunds = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const refundList = useMemo(() => refunds?.data ?? [], [refunds]);

    const applyFilters = () => {
        router.get(route('billing.refunds.index'), {
            search: search.trim(),
            status: statusFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const handleApprove = (refundId) => {
        if (window.confirm('Approve this refund? This will process the refund immediately.')) {
            router.post(route('billing.refunds.approve', refundId));
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Billing & Finance', href: '#' },
        { label: 'Refunds', href: route('billing.refunds.index') },
    ];

    return (
        <AppLayout>
            <Head title="Refunds" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Billing & Finance"
                        subTitle="Refunds"
                        breadcrumbItems={breadcrumbItems}
                    />
                </div>

                <div className="flex items-start gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-amber-800 dark:text-amber-300">About Refunds</p>
                        <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                            Refunds are created from paid invoices. Once approved, the refund amount is deducted from the invoice's paid amount.
                        </p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by Refund No..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>

                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    router.get(route('billing.refunds.index'), {
                                        search: search.trim(),
                                        status: e.target.value,
                                    }, { preserveState: true, preserveScroll: true });
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="completed">Completed</option>
                                <option value="rejected">Rejected</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Refund No</th>
                                    <th className="table-th">Invoice</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th">Reason</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {refundList.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-td text-center py-12">
                                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No refunds found
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    refundList.map((refund) => {
                                        const statusConfig = STATUS_CONFIG[refund.status] || STATUS_CONFIG.pending;
                                        return (
                                            <tr key={refund.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <span className="font-mono font-semibold text-gray-900 dark:text-white">
                                                        {refund.refund_no}
                                                    </span>
                                                </td>
                                                <td className="table-td text-sm">
                                                    <Link
                                                        href={route('billing.invoices.show', refund.invoice?.id)}
                                                        className="text-blue-600 dark:text-blue-400 hover:underline font-mono"
                                                    >
                                                        {refund.invoice?.invoice_no || '—'}
                                                    </Link>
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDate(refund.refund_date)}
                                                </td>
                                                <td className="table-td text-right font-mono font-semibold text-red-600 dark:text-red-400">
                                                    Rs. {fmtMoney(refund.amount)}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate" title={refund.reason}>
                                                    {refund.reason || '—'}
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.cls}`}>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                                <td className="table-td text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={route('billing.refunds.show', refund.id)}>
                                                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                                <Eye className="w-4 h-4" />
                                                            </Button>
                                                        </Link>

                                                        {refund.status === 'pending' && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleApprove(refund.id)}
                                                                    className="p-2 text-emerald-600 border border-emerald-200 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors"
                                                                    title="Approve Refund"
                                                                >
                                                                    <CheckCircle className="w-4 h-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => router.post(route('billing.refunds.reject', refund.id))}
                                                                    className="p-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                                    title="Reject Refund"
                                                                >
                                                                    <XCircle className="w-4 h-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}