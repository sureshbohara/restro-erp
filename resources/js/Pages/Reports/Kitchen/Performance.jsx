import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar, ChefHat, Clock, CheckCircle2,
    XCircle, Download, CreditCard, ArrowRight,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';

export default function KitchenPerformance({ filters = {}, counters = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.kitchen.performance'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Kitchen Performance" />

            <div className="space-y-3">
          

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Kitchen Performance"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Kitchen Performance', href: '#' },
                        ]}
                    />
                    <div className="flex items-center gap-2">
        

                        <Link
                            href={route('reports.financial.payment-methods')}
                            className="flex items-center gap-2 px-3 py-2 bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-lg text-sm font-medium border border-emerald-200 dark:border-emerald-500/20 transition-colors"
                        >
                            <CreditCard className="w-4 h-4" />
                            Payment Methods
                            <ArrowRight className="w-3 h-3" />
                        </Link>

                  
                  
                        <Link
                            href={route('reports.kitchen.performance-export', { from, to })}
                            className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                            <Download className="w-4 h-4" />
                            Export CSV
                        </Link>
                    </div>
                </div>

            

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

  
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <ChefHat className="w-5 h-5 text-purple-600 mb-2" />
                        <p className="text-sm text-gray-500">Total KOTs</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_kots || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Served</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.served_kots || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <XCircle className="w-5 h-5 text-red-600 mb-2" />
                        <p className="text-sm text-gray-500">Cancelled</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.cancelled_kots || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Clock className="w-5 h-5 text-amber-600 mb-2" />
                        <p className="text-sm text-gray-500">Avg Prep Time</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.avg_time || 0} min
                        </h3>
                    </div>
                </div>

            
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                            Preparation Counters
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Counter
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Total KOTs
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Served
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Cancelled
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Avg Time
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {counters.length > 0 ? (
                                    counters.map((counter) => (
                                        <tr
                                            key={counter.id}
                                            className="hover:bg-gray-50 dark:hover:bg-slate-700/30"
                                        >
                                            <td className="py-3 px-6">
                                                <div className="flex items-center gap-2">
                                                    <ChefHat className="w-4 h-4 text-purple-600" />
                                                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {counter.name}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                {counter.total_kots}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-emerald-600 font-semibold">
                                                {counter.served_kots}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-red-600 font-semibold">
                                                {counter.cancelled_kots}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm text-gray-600 dark:text-gray-400">
                                                {counter.avg_preparation_time} min
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="py-12 text-center">
                                            <ChefHat className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No kitchen data</p>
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