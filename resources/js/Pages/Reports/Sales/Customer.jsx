import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar, Download, Users, DollarSign,
    UserPlus, Repeat,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { salesTabs } from '@/Utils/reportTabs';
import { formatCurrency } from '@/Utils/date';

export default function CustomerReport({ filters = {}, customers = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.sales.customer'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Customer Report" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Customer Report"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Sales', href: route('reports.sales.index') },
                            { label: 'Customer', href: '#' },
                        ]}
                    />
                    <Link
                        href={route('reports.sales.customer-export', { from, to })}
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
                        <Users className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Customers</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_customers || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <UserPlus className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">New Customers</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.new_customers || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Repeat className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Returning</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.returning_customers || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <DollarSign className="w-5 h-5 text-amber-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Spent</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.total_spent)}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Top Customers</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Rank</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Phone</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Orders</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Total Spent</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Avg Order</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {customers.length > 0 ? (
                                    customers.map((c, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="py-3 px-6">
                                                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                                    idx === 0 ? 'bg-amber-100 text-amber-700' :
                                                    idx === 1 ? 'bg-gray-200 text-gray-700' :
                                                    idx === 2 ? 'bg-orange-100 text-orange-700' :
                                                    'bg-gray-100 text-gray-500'
                                                }`}>
                                                    {idx + 1}
                                                </div>
                                            </td>
                                            <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">
                                                {c.customer?.name || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                {c.customer?.phone || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                {c.total_orders}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-emerald-600">
                                                {formatCurrency(c.total_spent)}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-gray-600 dark:text-gray-400">
                                                {formatCurrency(c.avg_order_value)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center">
                                            <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No customer data</p>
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