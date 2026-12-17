import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { AlertTriangle, Calendar, Trash2, TrendingDown, Warehouse } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function WastageReport({ filters = {}, wastages = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const tabs = [
        { label: 'Stock', href: 'reports.inventory.stock', icon: Warehouse },
        { label: 'Wastage', href: 'reports.inventory.wastage', icon: Trash2 },
    ];

    const applyFilters = () => {
        router.get(route('reports.inventory.wastage'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Wastage Report" />

            <div className="space-y-3">
                <Breadcrumb
                    title="Reports"
                    subTitle="Wastage"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Wastage Report', href: '#' },
                    ]}
                />

                {/* ⭐ Tabs */}
                <ReportTabs tabs={tabs} />

                {/* Filters */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">From</label>
                            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="inputClass" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">To</label>
                            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="inputClass" />
                        </div>
                        <Button onClick={applyFilters} variant="primary" className="py-3">
                            <Calendar className="w-4 h-4 mr-2" /> Apply
                        </Button>
                    </div>
                </div>

       
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Trash2 className="w-5 h-5 text-red-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Wastage Records</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_wastage || 0}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-red-200 dark:border-red-500/20 p-5 bg-red-50/50 dark:bg-red-500/5">
                        <TrendingDown className="w-5 h-5 text-red-600 mb-2" />
                        <p className="text-sm text-red-600 font-medium">Total Cost</p>
                        <h3 className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">
                            {formatCurrency(summary.total_cost)}
                        </h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <AlertTriangle className="w-5 h-5 text-amber-600 mb-2" />
                        <p className="text-sm text-gray-500">Top Wasted Item</p>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-1 truncate">
                            {summary.top_items?.[0]?.name || '—'}
                        </h3>
                    </div>
                </div>

               
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <AlertTriangle className="w-5 h-5 text-amber-500" />
                            Wastage Records
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Item</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Type</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Quantity</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Cost</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Reason</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {wastages.length > 0 ? (
                                    wastages.map((w) => (
                                        <tr key={w.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="py-3 px-6 text-sm text-gray-700 dark:text-gray-300">
                                                {new Date(w.wastage_date).toLocaleDateString()}
                                            </td>
                                            <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">
                                                {w.item?.name || '—'}
                                            </td>
                                            <td className="py-3 px-6">
                                                <span className="inline-flex px-2 py-1 text-xs font-medium rounded bg-red-50 text-red-700 border border-red-200 capitalize">
                                                    {w.type}
                                                </span>
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                {Number(w.quantity).toFixed(2)}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-red-600">
                                                {formatCurrency(w.cost)}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                {w.reason || '—'}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center">
                                            <Trash2 className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No wastage records</p>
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