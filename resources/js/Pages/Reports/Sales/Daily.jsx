import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Calendar, Receipt, Eye, DollarSign, Target } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { salesTabs } from '@/Utils/reportTabs';
import { formatCurrency } from '@/Utils/date';

export default function DailySales({ filters = {}, orders = [], totals = {} }) {
    const [date, setDate] = useState(filters.date || new Date().toISOString().split('T')[0]);

    const applyFilter = () => {
        router.get(route('reports.sales.daily'), { date }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const avgValue = totals.count > 0 ? totals.revenue / totals.count : 0;

    return (
        <AppLayout>
            <Head title="Daily Sales Report" />

            <div className="space-y-3">
                <Breadcrumb
                    title="Reports"
                    subTitle="Daily Sales"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Sales', href: route('reports.sales.index') },
                        { label: 'Daily', href: '#' },
                    ]}
                />

                <ReportTabs tabs={salesTabs} />

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Select Date
                            </label>
                            <input
                                type="date"
                                value={date}
                                onChange={(e) => setDate(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <Button onClick={applyFilter} variant="primary" className="py-3">
                            <Calendar className="w-4 h-4 mr-2" />
                            Apply
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Receipt className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Orders</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {totals.count || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <DollarSign className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Revenue</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(totals.revenue)}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Target className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Avg Order Value</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(avgValue)}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Orders on {date}
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Order No</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Waiter</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Type</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Time</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {orders.length > 0 ? (
                                    orders.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="py-3 px-6 font-mono text-sm font-semibold text-emerald-600">
                                                {order.order_no}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-900 dark:text-white">
                                                {order.customer?.name || 'Walk-in'}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                {order.waiter?.name || '—'}
                                            </td>
                                            <td className="py-3 px-6">
                                                <span className="inline-flex px-2 py-1 text-xs font-medium rounded bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 capitalize">
                                                    {order.order_type}
                                                </span>
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                {formatCurrency(order.total_amount)}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400 font-mono">
                                                {new Date(order.created_at).toLocaleTimeString('en-US', {
                                                    hour: '2-digit',
                                                    minute: '2-digit',
                                                })}
                                            </td>
                                            <td className="py-3 px-6 text-right">
                                                <Link
                                                    href={route('order.orders.show', order.id)}
                                                    className="inline-flex items-center justify-center w-8 h-8 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg"
                                                >
                                                    <Eye className="w-4 h-4" />
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center">
                                            <Receipt className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No orders for this date</p>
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