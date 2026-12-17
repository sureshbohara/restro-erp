import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    TrendingUp,
    Calendar,
    Download,
    ShoppingBag,
    DollarSign,
    Target,
    Utensils,
    Truck,
    Globe,
    BarChart3,
    Users,
    Package,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function SalesIndex({ filters = {}, summary = {}, dailySales = [] }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const tabs = [
        { label: 'Overview', href: 'reports.sales.index', icon: BarChart3 },
        { label: 'Daily', href: 'reports.sales.daily', icon: Calendar },
        { label: 'Item-wise', href: 'reports.sales.item-wise', icon: Package },
        { label: 'Waiter-wise', href: 'reports.sales.waiter-wise', icon: Users },
    ];

    const statCards = [
        {
            label: 'Total Revenue',
            value: formatCurrency(summary.total_revenue),
            icon: DollarSign,
            color: 'emerald',
        },
        {
            label: 'Total Orders',
            value: summary.total_orders || 0,
            icon: ShoppingBag,
            color: 'blue',
        },
        {
            label: 'Avg Order Value',
            value: formatCurrency(summary.avg_order_value),
            icon: Target,
            color: 'violet',
        },
        {
            label: 'Delivery Orders',
            value: summary.delivery_count || 0,
            icon: Truck,
            color: 'amber',
        },
    ];

    const maxRevenue =
        dailySales.length > 0
            ? Math.max(...dailySales.map((d) => d.revenue))
            : 0;

    const applyFilters = () => {
        router.get(
            route('reports.sales.index'),
            { from, to },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Sales Reports" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Sales"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Sales Reports', href: '#' },
                        ]}
                    />
                    <Link
                        href={route('reports.sales.export', { from, to })}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </Link>
                </div>

             
                <ReportTabs tabs={tabs} />

            
                <div className="card p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="labelClass">From Date</label>
                            <input
                                type="date"
                                value={from}
                                onChange={(e) => setFrom(e.target.value)}
                                className="inputClass"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="labelClass">To Date</label>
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

                {/* Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {statCards.map((stat, idx) => {
                        const Icon = stat.icon;
                        return (
                            <div key={idx} className="card p-5">
                                <div
                                    className={`w-10 h-10 rounded-lg bg-${stat.color}-50 dark:bg-${stat.color}-500/10 flex items-center justify-center mb-3`}
                                >
                                    <Icon
                                        className={`w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400`}
                                    />
                                </div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {stat.label}
                                </p>
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                                    {stat.value}
                                </h3>
                            </div>
                        );
                    })}
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Daily Sales Trend */}
                    <div className="card p-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <TrendingUp className="w-5 h-5 text-primary-600" />
                            Daily Sales Trend
                        </h2>
                        {dailySales.length > 0 ? (
                            <div className="space-y-3">
                                {dailySales.map((day, idx) => {
                                    const percentage =
                                        maxRevenue > 0
                                            ? (day.revenue / maxRevenue) * 100
                                            : 0;
                                    return (
                                        <div key={idx}>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-medium text-gray-600 dark:text-gray-400 w-20">
                                                    {day.date}
                                                </span>
                                                <span className="text-xs font-bold text-gray-900 dark:text-white">
                                                    {formatCurrency(day.revenue)}
                                                </span>
                                            </div>
                                            <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                                <div
                                                    className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-500"
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                            <p className="text-[10px] text-gray-400 mt-0.5 text-right">
                                                {day.orders} orders
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="text-center py-10">
                                <TrendingUp className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                <p className="text-sm text-gray-500">
                                    No sales data
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Order Type Breakdown */}
                    <div className="card p-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                            Order Type Breakdown
                        </h2>
                        <div className="space-y-4">
                            {[
                                {
                                    label: 'Dine In',
                                    count: summary.dine_in_count || 0,
                                    icon: Utensils,
                                    color: 'emerald',
                                },
                                {
                                    label: 'Takeaway',
                                    count: summary.takeaway_count || 0,
                                    icon: ShoppingBag,
                                    color: 'blue',
                                },
                                {
                                    label: 'Delivery',
                                    count: summary.delivery_count || 0,
                                    icon: Truck,
                                    color: 'amber',
                                },
                                {
                                    label: 'Online',
                                    count: summary.online_count || 0,
                                    icon: Globe,
                                    color: 'violet',
                                },
                            ].map((type) => {
                                const Icon = type.icon;
                                const total =
                                    (summary.dine_in_count || 0) +
                                    (summary.takeaway_count || 0) +
                                    (summary.delivery_count || 0) +
                                    (summary.online_count || 0);
                                const percentage =
                                    total > 0
                                        ? Math.round((type.count / total) * 100)
                                        : 0;
                                return (
                                    <div key={type.label}>
                                        <div className="flex items-center justify-between mb-1.5">
                                            <div className="flex items-center gap-2">
                                                <Icon
                                                    className={`w-4 h-4 text-${type.color}-600`}
                                                />
                                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    {type.label}
                                                </span>
                                            </div>
                                            <span className="text-sm font-bold text-gray-900 dark:text-white">
                                                {type.count} ({percentage}%)
                                            </span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                            <div
                                                className={`h-full bg-${type.color}-500 rounded-full transition-all duration-500`}
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}