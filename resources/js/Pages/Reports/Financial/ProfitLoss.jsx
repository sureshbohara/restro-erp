import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Calendar,
    DollarSign,
    TrendingUp,
    TrendingDown,
    Receipt,
    BarChart3,
    FileText,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function ProfitLoss({ filters = {}, summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const tabs = [
        {
            label: 'Profit & Loss',
            href: 'reports.financial.profit-loss',
            icon: BarChart3,
        },
        { label: 'VAT Report', href: 'reports.financial.vat', icon: FileText },
    ];

    const isProfit = summary.net_profit >= 0;

    const applyFilters = () => {
        router.get(
            route('reports.financial.profit-loss'),
            { from, to },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Profit & Loss Report" />

            <div className="space-y-4">
                <Breadcrumb
                    title="Reports"
                    subTitle="Profit & Loss"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Financial', href: '#' },
                    ]}
                />

               
                <ReportTabs tabs={tabs} />

           
                <div className="card p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="labelClass">From</label>
                            <input
                                type="date"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="labelClass">To</label>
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

                {/* P&L Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <div className="card p-5">
                        <DollarSign className="w-5 h-5 text-emerald-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Revenue</p>
                        <h3 className="text-2xl font-bold text-emerald-600 mt-1">
                            {formatCurrency(summary.total_revenue)}
                        </h3>
                    </div>
                    <div className="card p-5">
                        <Receipt className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">VAT Collected</p>
                        <h3 className="text-2xl font-bold text-blue-600 mt-1">
                            {formatCurrency(summary.vat_collected)}
                        </h3>
                    </div>
                    <div className="card p-5">
                        <Receipt className="w-5 h-5 text-violet-600 mb-2" />
                        <p className="text-sm text-gray-500">Service Charge</p>
                        <h3 className="text-2xl font-bold text-violet-600 mt-1">
                            {formatCurrency(summary.service_charge)}
                        </h3>
                    </div>
                    <div className="card p-5">
                        <TrendingDown className="w-5 h-5 text-red-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Expenses</p>
                        <h3 className="text-2xl font-bold text-red-600 mt-1">
                            {formatCurrency(summary.total_expenses)}
                        </h3>
                    </div>
                    <div
                        className={`rounded-xl border p-5 ${
                            isProfit
                                ? 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-200'
                                : 'bg-red-50 dark:bg-red-500/10 border-red-200'
                        }`}
                    >
                        {isProfit ? (
                            <TrendingUp className="w-5 h-5 text-emerald-600 mb-2" />
                        ) : (
                            <TrendingDown className="w-5 h-5 text-red-600 mb-2" />
                        )}
                        <p
                            className={`text-sm font-medium ${
                                isProfit ? 'text-emerald-600' : 'text-red-600'
                            }`}
                        >
                            {isProfit ? 'Net Profit' : 'Net Loss'}
                        </p>
                        <h3
                            className={`text-2xl font-bold mt-1 ${
                                isProfit
                                    ? 'text-emerald-700 dark:text-emerald-400'
                                    : 'text-red-700 dark:text-red-400'
                            }`}
                        >
                            {formatCurrency(Math.abs(summary.net_profit))}
                        </h3>
                    </div>
                </div>

                {/* Visual Breakdown */}
                <div className="card p-6">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-6">
                        Financial Breakdown
                    </h2>
                    <div className="space-y-4">
                        {[
                            {
                                label: 'Revenue',
                                value: summary.total_revenue,
                                color: 'emerald',
                            },
                            {
                                label: 'VAT Collected',
                                value: summary.vat_collected,
                                color: 'blue',
                            },
                            {
                                label: 'Service Charge',
                                value: summary.service_charge,
                                color: 'violet',
                            },
                            {
                                label: 'Expenses',
                                value: summary.total_expenses,
                                color: 'red',
                            },
                        ].map((item) => {
                            const maxValue = Math.max(
                                summary.total_revenue || 0,
                                summary.vat_collected || 0,
                                summary.service_charge || 0,
                                summary.total_expenses || 0
                            );
                            const percentage =
                                maxValue > 0
                                    ? (item.value / maxValue) * 100
                                    : 0;
                            return (
                                <div key={item.label}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            {item.label}
                                        </span>
                                        <span
                                            className={`text-sm font-bold text-${item.color}-600`}
                                        >
                                            {formatCurrency(item.value)}
                                        </span>
                                    </div>
                                    <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                        <div
                                            className={`h-full bg-${item.color}-500 rounded-full transition-all duration-500`}
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}