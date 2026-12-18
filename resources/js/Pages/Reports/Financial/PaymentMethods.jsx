import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar, CreditCard, DollarSign, Wallet,
    Receipt, Download, ChefHat, ArrowRight,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { financialTabs } from '@/Utils/reportTabs';
import { formatCurrency } from '@/Utils/date';

export default function PaymentMethods({
    filters = {},
    payments = [],
    dailyBreakdown = [],
    summary = {},
}) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(
            route('reports.financial.payment-methods'),
            { from, to },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Payment Methods Report" />

            <div className="space-y-3">
           
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Payment Methods"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Financial', href: route('reports.financial.profit-loss') },
                            { label: 'Payment Methods', href: '#' },
                        ]}
                    />
                    <div className="flex items-center gap-2">
                        {/* Cross-link to Kitchen */}
                        <Link
                            href={route('reports.kitchen.performance')}
                            className="flex items-center gap-2 px-3 py-2 bg-purple-50 dark:bg-purple-500/10 text-purple-700 dark:text-purple-400 hover:bg-purple-100 rounded-lg text-sm font-medium border border-purple-200 dark:border-purple-500/20"
                        >
                            <ChefHat className="w-4 h-4" />
                            Kitchen
                            <ArrowRight className="w-3 h-3" />
                        </Link>
                        <Link
                            href={route('reports.financial.payment-methods-export', { from, to })}
                            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium"
                        >
                            <Download className="w-4 h-4" />
                            Export CSV
                        </Link>
                    </div>
                </div>

                {/* Tabs */}
                <ReportTabs tabs={financialTabs} />

                {/* Filters */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                From
                            </label>
                            <input
                                type="date"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                To
                            </label>
                            <input
                                type="date"
                                value={to}
                                onChange={(e) => setTo(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <Button onClick={applyFilters} variant="primary" className="py-3">
                            <Calendar className="w-4 h-4 mr-2" />
                            Apply
                        </Button>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <DollarSign className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Amount</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.total_amount)}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Receipt className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Transactions</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_transactions || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Wallet className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Methods Used</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.methods_used || 0}
                        </h3>
                    </div>
                </div>

                {/* Payment Breakdown */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                        Payment Breakdown
                    </h2>
                    {payments.length > 0 ? (
                        <div className="space-y-4">
                            {payments.map((p, idx) => (
                                <div key={idx}>
                                    <div className="flex items-center justify-between mb-1.5">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 capitalize">
                                            {p.payment_method}
                                        </span>
                                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                                            {formatCurrency(p.total_amount)} ({p.percentage}%)
                                        </span>
                                    </div>
                                    <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500"
                                            style={{ width: `${p.percentage}%` }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="text-sm text-gray-500">No payment data</p>
                        </div>
                    )}
                </div>

                {/* Details Table */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Details</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Method</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Transactions</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Total</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Avg</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Share</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {payments.length > 0 ? (
                                    payments.map((p, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white capitalize">
                                                {p.payment_method}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-gray-700 dark:text-gray-300">
                                                {p.total_transactions}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-emerald-600">
                                                {formatCurrency(p.total_amount)}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-gray-600 dark:text-gray-400">
                                                {formatCurrency(p.avg_amount)}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-gray-900 dark:text-white">
                                                {p.percentage}%
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-12 text-center">
                                            <CreditCard className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No payment data</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}