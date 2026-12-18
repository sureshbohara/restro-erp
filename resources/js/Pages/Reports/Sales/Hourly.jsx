import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Calendar, Clock, TrendingUp, ShoppingBag, BarChart3,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { salesTabs } from '@/Utils/reportTabs';
import { formatCurrency } from '@/Utils/date';

export default function HourlySales({ filters = {}, hourly = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.sales.hourly'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const maxRevenue = hourly.length > 0
        ? Math.max(...hourly.map((h) => h.revenue))
        : 0;

    return (
        <AppLayout>
            <Head title="Hourly Sales" />

            <div className="space-y-3">
                <Breadcrumb
                    title="Reports"
                    subTitle="Hourly Sales"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Sales', href: route('reports.sales.index') },
                        { label: 'Hourly', href: '#' },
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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Clock className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Peak Hour</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.peak_hour || '—'}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <TrendingUp className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Peak Revenue</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.peak_revenue)}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <ShoppingBag className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Orders</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_orders || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <BarChart3 className="w-5 h-5 text-amber-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Revenue</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.total_revenue)}
                        </h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Sales by Hour</h2>
                    {hourly.length > 0 ? (
                        <div className="space-y-2">
                            {hourly.map((h) => {
                                const pct = maxRevenue > 0 ? (h.revenue / maxRevenue) * 100 : 0;
                                return (
                                    <div key={h.hour} className="flex items-center gap-3">
                                        <span className="text-xs font-medium text-gray-500 w-14">
                                            {h.label}
                                        </span>
                                        <div className="flex-1 bg-gray-100 dark:bg-slate-700 rounded-full h-5 overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                                                style={{ width: `${Math.max(pct, 0)}%` }}
                                            >
                                                {pct > 15 && (
                                                    <span className="text-[10px] font-bold text-white">
                                                        {formatCurrency(h.revenue)}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <span className="text-xs text-gray-600 dark:text-gray-400 w-20 text-right">
                                            {h.orders} orders
                                        </span>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="text-center py-10">
                            <Clock className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p className="text-sm text-gray-500">No hourly data</p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}