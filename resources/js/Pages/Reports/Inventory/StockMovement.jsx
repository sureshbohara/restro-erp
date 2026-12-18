import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Calendar, Package, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function StockMovement({ filters = {}, movements = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const tabs = [
        { label: 'Stock', href: 'reports.inventory.stock', icon: Package },
        { label: 'Wastage', href: 'reports.inventory.wastage', icon: AlertTriangle },
        { label: 'Stock Movement', href: 'reports.inventory.stock-movement', icon: TrendingUp },
    ];

    const applyFilters = () => {
        router.get(route('reports.inventory.stock-movement'), { from, to }, {
            preserveState: true, preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Stock Movement" />

            <div className="space-y-3">
                <Breadcrumb
                    title="Reports"
                    subTitle="Stock Movement"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Inventory', href: route('reports.inventory.stock') },
                        { label: 'Stock Movement', href: '#' },
                    ]}
                />

                <ReportTabs tabs={tabs} />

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

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <Package className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Batches</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summary.total_batches || 0}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <TrendingUp className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Quantity</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summary.total_quantity || 0}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <DollarSign className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Cost</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(summary.total_cost)}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <AlertTriangle className="w-5 h-5 text-red-600 mb-2" />
                        <p className="text-sm text-gray-500">Expiring Soon</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summary.expiring_soon || 0}</h3>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">Purchase Batches</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Item</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">SKU</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Batch</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Qty</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Unit Price</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Total</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Expiry</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {movements.length > 0 ? movements.map((m, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                        <td className="py-3 px-6 text-sm font-medium text-gray-900 dark:text-white">{m.item_name}</td>
                                        <td className="py-3 px-6 font-mono text-sm text-gray-600 dark:text-gray-400">{m.sku || '—'}</td>
                                        <td className="py-3 px-6 font-mono text-sm text-gray-700 dark:text-gray-300">{m.batch_no}</td>
                                        <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">{m.quantity}</td>
                                        <td className="py-3 px-6 text-right text-sm text-gray-600 dark:text-gray-400">{formatCurrency(m.purchase_price)}</td>
                                        <td className="py-3 px-6 text-right text-sm font-semibold text-emerald-600">{formatCurrency(m.total_cost)}</td>
                                        <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                            {m.expiry_date ? new Date(m.expiry_date).toLocaleDateString() : '—'}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center">
                                            <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No stock movements</p>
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