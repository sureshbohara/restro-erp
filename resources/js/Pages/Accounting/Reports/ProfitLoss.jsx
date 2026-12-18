import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Filter, TrendingUp, Download } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency } from '@/Utils/date';

export default function ProfitLoss({ data = {}, totals = {}, filters = {}, branches = [] }) {
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const applyFilters = () => {
        router.get(
            route('accounting.reports.profit-loss'),
            { branch_id: branchId, start_date: startDate, end_date: endDate },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setBranchId('');
        setStartDate('');
        setEndDate('');
        router.get(route('accounting.reports.profit-loss'), {}, { preserveState: true, preserveScroll: true });
    };

    const renderSection = (title, items, colorClass) => (
        <div className="mb-6">
            <h4 className={`text-sm font-bold uppercase tracking-wider mb-2 ${colorClass}`}>{title}</h4>
            <table className="w-full">
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {items.map((item, idx) => (
                        <tr key={idx}>
                            <td className="py-2 pl-4 text-sm text-gray-700 dark:text-gray-300">
                                <span className="font-mono text-gray-500 mr-2">{item.code}</span>
                                {item.name}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono text-sm">
                                {formatCurrency(item.amount)}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <AppLayout>
            <Head title="Profit & Loss" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting Reports"
                        subTitle="Profit & Loss Statement"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Reports', href: route('accounting.reports.profit-loss') },
                        ]}
                    />
                    <Button variant="outline" size="md">
                        <Download className="w-4 h-4 mr-1.5" /> Export PDF
                    </Button>
                </div>

  
                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="inputClass w-full">
                                <option value="">All Branches</option>
                                {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="inputClass w-full" />
                        </div>
                        <div>
                            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="inputClass w-full" />
                        </div>
                        <div className="flex items-end gap-2">
                            <Button variant="primary" onClick={applyFilters}><Filter className="w-4 h-6 mr-1.5" /> Filter</Button>
                            {(branchId || startDate || endDate) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>Clear</Button>
                            )}
                        </div>
                    </div>
                </div>

              
                <div className="card overflow-hidden p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <TrendingUp className="w-6 h-6 text-emerald-600" />
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Profit & Loss Statement</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                   
                        <div>
                            {renderSection('Income / Revenue', data.income || [], 'text-emerald-600')}
                            <div className="border-t-2 border-emerald-200 dark:border-emerald-800 pt-3 flex justify-between items-center">
                                <span className="font-bold text-emerald-800 dark:text-emerald-300">Total Income</span>
                                <span className="font-bold font-mono text-emerald-800 dark:text-emerald-300">
                                    {formatCurrency(totals.income)}
                                </span>
                            </div>
                        </div>

                        {/* Expense Section */}
                        <div>
                            {renderSection('Expenses', data.expense || [], 'text-red-600')}
                            <div className="border-t-2 border-red-200 dark:border-red-800 pt-3 flex justify-between items-center">
                                <span className="font-bold text-red-800 dark:text-red-300">Total Expenses</span>
                                <span className="font-bold font-mono text-red-800 dark:text-red-300">
                                    {formatCurrency(totals.expense)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Net Profit/Loss Summary */}
                    <div className={`mt-8 p-6 rounded-lg border-2 ${totals.net_profit >= 0 ? 'bg-emerald-50 border-emerald-200 dark:bg-emerald-900/20 dark:border-emerald-800' : 'bg-red-50 border-red-200 dark:bg-red-900/20 dark:border-red-800'}`}>
                        <div className="flex justify-between items-center">
                            <span className={`text-lg font-bold ${totals.net_profit >= 0 ? 'text-emerald-800 dark:text-emerald-300' : 'text-red-800 dark:text-red-300'}`}>
                                {totals.net_profit >= 0 ? 'Net Profit' : 'Net Loss'}
                            </span>
                            <span className={`text-2xl font-bold font-mono ${totals.net_profit >= 0 ? 'text-emerald-700 dark:text-emerald-400' : 'text-red-700 dark:text-red-400'}`}>
                                {formatCurrency(Math.abs(totals.net_profit))}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}