import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, CreditCard, Filter } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending:  { label: 'Pending',  cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    success:  { label: 'Success',  cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    failed:   { label: 'Failed',   cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    refunded: { label: 'Refunded', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
};

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function PaymentsIndex({ payments = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const paymentList = useMemo(() => payments?.data ?? [], [payments]);

    const applyFilters = () => {
        router.get(route('billing.payments.index'), {
            search: search.trim(),
        }, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Billing & Finance', href: '#' },
        { label: 'Payments', href: route('billing.payments.index') },
    ];

    return (
        <AppLayout>
            <Head title="Payments" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Billing & Finance"
                        subTitle="Payments"
                        breadcrumbItems={breadcrumbItems}
                    />
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by Payment No..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Payment No</th>
                                    <th className="table-th">Invoice</th>
                                    <th className="table-th">Order</th>
                                    <th className="table-th">Method</th>
                                    <th className="table-th">Date</th>
                                    <th className="table-th text-right">Amount</th>
                                    <th className="table-th">Received By</th>
                                    <th className="table-th">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {paymentList.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="table-td text-center py-12">
                                            <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No payments found
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    paymentList.map((payment) => {
                                        const statusConfig = STATUS_CONFIG[payment.status] || STATUS_CONFIG.pending;
                                        return (
                                            <tr key={payment.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <span className="font-mono font-semibold text-gray-900 dark:text-white">
                                                        {payment.payment_no}
                                                    </span>
                                                </td>
                                                <td className="table-td text-sm">
                                                    {payment.invoice ? (
                                                        <Link
                                                            href={route('billing.invoices.show', payment.invoice.id)}
                                                            className="text-blue-600 dark:text-blue-400 hover:underline font-mono text-xs"
                                                        >
                                                            {payment.invoice.invoice_no}
                                                        </Link>
                                                    ) : '—'}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {payment.order?.order_no || '—'}
                                                </td>
                                                <td className="table-td text-sm text-gray-900 dark:text-white capitalize">
                                                    {payment.payment_method?.name || '—'}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDate(payment.payment_date)}
                                                </td>
                                                <td className="table-td text-right font-mono font-semibold text-emerald-600">
                                                    Rs. {fmtMoney(payment.amount)}
                                                </td>
                                                <td className="table-td text-sm text-gray-700 dark:text-gray-300">
                                                    {payment.receiver?.name || '—'}
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.cls}`}>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {payments?.links && payments.links.length > 3 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing <span className="font-medium">{payments.from || 0}</span> to{' '}
                                <span className="font-medium">{payments.to || 0}</span> of{' '}
                                <span className="font-medium">{payments.total}</span> results
                            </div>
                            <div className="flex gap-1">
                                {payments.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                                                link.active
                                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600'
                                            }`}
                                        />
                                    ) : (
                                        <span
                                            key={index}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className="px-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-slate-700 text-gray-400 cursor-not-allowed"
                                        />
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}