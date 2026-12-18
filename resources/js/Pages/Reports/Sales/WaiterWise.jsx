import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Calendar, UserCheck, Trophy, DollarSign } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { salesTabs } from '@/Utils/reportTabs';
import { formatCurrency } from '@/Utils/date';

export default function WaiterWiseSales({ filters = {}, waiters = [] }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.sales.waiter-wise'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const totalSales = waiters.reduce((sum, w) => sum + w.total_sales, 0);

    return (
        <AppLayout>
            <Head title="Waiter-wise Sales" />

            <div className="space-y-3">
                <Breadcrumb
                    title="Reports"
                    subTitle="Waiter-wise Sales"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Sales', href: route('reports.sales.index') },
                        { label: 'Waiter-wise', href: '#' },
                    ]}
                />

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

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <UserCheck className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Active Waiters</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {waiters.length}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <DollarSign className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Sales</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(totalSales)}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Trophy className="w-5 h-5 text-amber-600 mb-2" />
                        <p className="text-sm text-gray-500">Top Performer</p>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-1 truncate">
                            {waiters[0]?.waiter_name || '—'}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Staff Performance</h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Rank</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Waiter</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Designation</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Orders</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Sales</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Avg Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {waiters.length > 0 ? (
                                    waiters.map((waiter, idx) => (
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
                                                {waiter.waiter_name || 'Unassigned'}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400 capitalize">
                                                {waiter.designation || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                {waiter.total_orders}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-emerald-600">
                                                {formatCurrency(waiter.total_sales)}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-gray-600 dark:text-gray-400">
                                                {formatCurrency(waiter.avg_order_value)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center">
                                            <UserCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No waiter data</p>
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