import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar, Download, Percent, DollarSign,
    ShoppingBag, TrendingDown,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { salesTabs } from '@/Utils/reportTabs';
import { formatCurrency } from '@/Utils/date';

export default function DiscountReport({ filters = {}, orders = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.sales.discount'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Discount Report" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Discount Report"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Sales', href: route('reports.sales.index') },
                            { label: 'Discount', href: '#' },
                        ]}
                    />
                    <Link
                        href={route('reports.sales.discount-export', { from, to })}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </Link>
                </div>

                <ReportTabs tabs={salesTabs} />

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">From</label>
                            <input
                                type="date"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">To</label>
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <DollarSign className="w-5 h-5 text-red-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Discount</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.total_discount)}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <ShoppingBag className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Discounted Orders</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_orders || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Percent className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Discount %</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.discount_percentage || 0}%
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <TrendingDown className="w-5 h-5 text-amber-600 mb-2" />
                        <p className="text-sm text-gray-500">Avg Discount</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.avg_discount)}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Discounted Orders</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Order No</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Waiter</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Total</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Discount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {orders.length > 0 ? (
                                    orders.map((o) => (
                                        <tr key={o.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="py-3 px-6 font-mono text-sm font-semibold text-emerald-600">
                                                {o.order_no}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                {new Date(o.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-900 dark:text-white">
                                                {o.customer?.name || 'Walk-in'}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                {o.waiter?.name || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                {formatCurrency(o.total_amount)}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-red-600">
                                                -{formatCurrency(o.discount_amount)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center">
                                            <Percent className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No discounts in this period</p>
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