import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    Calendar,
    UserCheck,
    Trophy,
    DollarSign,
    ShoppingBag,
    TrendingUp,
    Download,
    BarChart3,
    Clock,
    Award,
    Target,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function StaffPerformance({ filters = {}, staff = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const tabs = [
        { label: 'Performance', href: 'reports.staff.performance', icon: BarChart3 },
        { label: 'Attendance', href: 'reports.staff.attendance', icon: Calendar },
    ];

    const applyFilters = () => {
        router.get(
            route('reports.staff.performance'),
            { from, to },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleExport = () => {
        router.get(route('reports.staff.export'), { from, to });
    };


    const maxSales = staff.length > 0 ? Math.max(...staff.map((s) => s.total_sales)) : 0;

    return (
        <AppLayout>
            <Head title="Staff Performance Report" />

            <div className="space-y-4">
            
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Staff Performance"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Staff Reports', href: '#' },
                        ]}
                    />
                    <Button onClick={handleExport} variant="primary">
                        <Download className="w-4 h-4 mr-2" />
                        Export CSV
                    </Button>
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

       
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-blue-500/10 flex items-center justify-center">
                                <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Active Staff</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_staff || 0}
                        </h3>
                    </div>

                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-emerald-500/10 flex items-center justify-center">
                                <DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Sales</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.total_sales)}
                        </h3>
                    </div>

                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-violet-50 dark:bg-violet-500/10 flex items-center justify-center">
                                <ShoppingBag className="w-5 h-5 text-violet-600 dark:text-violet-400" />
                            </div>
                            <TrendingUp className="w-4 h-4 text-emerald-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Total Orders</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {summary.total_orders || 0}
                        </h3>
                    </div>

                    <div className="card p-5">
                        <div className="flex items-center justify-between mb-3">
                            <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-amber-500/10 flex items-center justify-center">
                                <Trophy className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                            </div>
                            <Award className="w-4 h-4 text-amber-500" />
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Top Performer</p>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mt-1 truncate">
                            {summary.top_performer?.name || '—'}
                        </h3>
                    </div>
                </div>

                {/* Performance Chart */}
                {staff.length > 0 && (
                    <div className="card p-6">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                            <Target className="w-5 h-5 text-primary-600" />
                            Sales Performance by Staff
                        </h2>
                        <div className="space-y-3">
                            {staff.slice(0, 10).map((member, idx) => {
                                const percentage = maxSales > 0 ? (member.total_sales / maxSales) * 100 : 0;
                                return (
                                    <div key={member.id} className="group">
                                        <div className="flex items-center justify-between mb-1.5">
                                            <div className="flex items-center gap-2 min-w-0 flex-1">
                                                <div
                                                    className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0 ${
                                                        idx === 0
                                                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                                            : idx === 1
                                                            ? 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                            : idx === 2
                                                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400'
                                                            : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400'
                                                    }`}
                                                >
                                                    {idx + 1}
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                                                        {member.name}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {member.designation} • {member.employee_code}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right flex-shrink-0 ml-4">
                                                <p className="text-sm font-bold text-gray-900 dark:text-white">
                                                    {formatCurrency(member.total_sales)}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {member.total_orders} orders
                                                </p>
                                            </div>
                                        </div>
                                        <div className="w-full bg-gray-100 dark:bg-slate-700 rounded-full h-2 overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-primary-500 to-primary-600 rounded-full transition-all duration-700 group-hover:from-primary-600 group-hover:to-primary-700"
                                                style={{ width: `${percentage}%` }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* Staff Table */}
                <div className="card overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-primary-600" />
                            Detailed Staff Performance
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="table-th">Rank</th>
                                    <th className="table-th">Staff</th>
                                    <th className="table-th">Designation</th>
                                    <th className="table-th text-right">Orders</th>
                                    <th className="table-th text-right">Sales</th>
                                    <th className="table-th text-right">Avg Value</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {staff.length > 0 ? (
                                    staff.map((member, idx) => (
                                        <tr key={member.id} className="table-row-hover">
                                            <td className="table-td">
                                                <div
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                                                        idx === 0
                                                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-500/20 dark:text-amber-400'
                                                            : idx === 1
                                                            ? 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                                                            : idx === 2
                                                            ? 'bg-orange-100 text-orange-700 dark:bg-orange-500/20 dark:text-orange-400'
                                                            : 'bg-gray-100 text-gray-500 dark:bg-slate-700 dark:text-gray-400'
                                                    }`}
                                                >
                                                    {idx + 1}
                                                </div>
                                            </td>
                                            <td className="table-td">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {member.name}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {member.employee_code}
                                                </p>
                                            </td>
                                            <td className="table-td capitalize">{member.designation}</td>
                                            <td className="table-td text-right font-bold text-gray-900 dark:text-white">
                                                {member.total_orders}
                                            </td>
                                            <td className="table-td text-right font-semibold text-emerald-600 dark:text-emerald-400">
                                                {formatCurrency(member.total_sales)}
                                            </td>
                                            <td className="table-td text-right text-gray-600 dark:text-gray-400">
                                                {formatCurrency(member.avg_order_value)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="table-td text-center py-12">
                                            <UserCheck className="w-12 h-12 mx-auto mb-3 text-gray-300 dark:text-gray-600" />
                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                No staff data for this period
                                            </p>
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