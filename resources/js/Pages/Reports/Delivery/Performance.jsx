import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Calendar, Truck, CheckCircle2, Clock,
    XCircle, DollarSign, UserCheck, MapPin
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency } from '@/Utils/date';

export default function DeliveryPerformance({
    filters = {},
    deliveries = [],
    riders = [],
    summary = {}
}) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.delivery.performance'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const getStatusBadge = (status) => {
        const styles = {
            pending: 'bg-gray-100 text-gray-700 border-gray-200',
            assigned: 'bg-blue-100 text-blue-700 border-blue-200',
            picked: 'bg-amber-100 text-amber-700 border-amber-200',
            on_way: 'bg-purple-100 text-purple-700 border-purple-200',
            delivered: 'bg-emerald-100 text-emerald-700 border-emerald-200',
            cancelled: 'bg-red-100 text-red-700 border-red-200',
        };
        return styles[status] || styles.pending;
    };

    const summaryCards = [
        {
            label: 'Total Deliveries',
            value: summary.total_deliveries || 0,
            icon: Truck,
            color: 'blue',
        },
        {
            label: 'Delivered',
            value: summary.delivered || 0,
            icon: CheckCircle2,
            color: 'emerald',
        },
        {
            label: 'Pending',
            value: summary.pending || 0,
            icon: Clock,
            color: 'gray',
        },
        {
            label: 'On The Way',
            value: summary.on_way || 0,
            icon: MapPin,
            color: 'purple',
        },
        {
            label: 'Cancelled',
            value: summary.cancelled || 0,
            icon: XCircle,
            color: 'red',
        },
        {
            label: 'Total Charge',
            value: formatCurrency(summary.total_charge),
            icon: DollarSign,
            color: 'amber',
        },
        {
            label: 'Active Riders',
            value: summary.active_riders || 0,
            icon: UserCheck,
            color: 'violet',
        },
    ];

    return (
        <AppLayout>
            <Head title="Delivery Performance" />

            <div className="space-y-3">
        
                <Breadcrumb
                    title="Reports"
                    subTitle="Delivery Performance"
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Delivery Performance', href: '#' },
                    ]}
                />

           
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                From Date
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
                                To Date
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

                {/* Summary Cards */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                    {summaryCards.map((stat, idx) => {
                        const Icon = stat.icon;
                        return (
                            <div
                                key={idx}
                                className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5"
                            >
                                <div className={`w-10 h-10 rounded-lg bg-${stat.color}-50 dark:bg-${stat.color}-500/10 flex items-center justify-center mb-3`}>
                                    <Icon className={`w-5 h-5 text-${stat.color}-600 dark:text-${stat.color}-400`} />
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

                {/* Riders Performance */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <UserCheck className="w-5 h-5 text-violet-600" />
                            Rider Performance
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Delivery count per rider
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Rank
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Rider
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Phone
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Vehicle
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Total
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Delivered
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Success Rate
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {riders.length > 0 ? (
                                    riders.map((rider, idx) => {
                                        const successRate = rider.total_deliveries > 0
                                            ? Math.round((rider.delivered / rider.total_deliveries) * 100)
                                            : 0;

                                        return (
                                            <tr
                                                key={rider.id}
                                                className="hover:bg-gray-50 dark:hover:bg-slate-700/30"
                                            >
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
                                                <td className="py-3 px-6">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {rider.name}
                                                    </p>
                                                </td>
                                                <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400 font-mono">
                                                    {rider.phone || '—'}
                                                </td>
                                                <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                    {rider.vehicle_no || '—'}
                                                </td>
                                                <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">
                                                    {rider.total_deliveries}
                                                </td>
                                                <td className="py-3 px-6 text-right text-sm text-emerald-600 font-semibold">
                                                    {rider.delivered}
                                                </td>
                                                <td className="py-3 px-6 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <div className="w-16 h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                                            <div
                                                                className="h-full bg-emerald-500 rounded-full"
                                                                style={{ width: `${successRate}%` }}
                                                            ></div>
                                                        </div>
                                                        <span className="text-xs font-medium text-gray-600 dark:text-gray-400 w-10 text-right">
                                                            {successRate}%
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan="7" className="py-12 text-center">
                                            <UserCheck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No rider data</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Recent Deliveries */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Truck className="w-5 h-5 text-blue-600" />
                            Recent Deliveries
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            Latest {deliveries.length} delivery records
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Order No
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Receiver
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Address
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Zone
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Rider
                                    </th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Charge
                                    </th>
                                    <th className="text-center py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Status
                                    </th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">
                                        Date
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {deliveries.length > 0 ? (
                                    deliveries.slice(0, 20).map((delivery) => (
                                        <tr
                                            key={delivery.id}
                                            className="hover:bg-gray-50 dark:hover:bg-slate-700/30"
                                        >
                                            <td className="py-3 px-6 font-mono text-sm font-semibold text-emerald-600">
                                                {delivery.order?.order_no || `#${delivery.order_id}`}
                                            </td>
                                            <td className="py-3 px-6">
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                    {delivery.receiver_name || '—'}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                                    {delivery.receiver_phone || ''}
                                                </p>
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400 max-w-xs truncate">
                                                {delivery.delivery_address || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400">
                                                {delivery.zone?.name || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-900 dark:text-white">
                                                {delivery.rider?.name || '—'}
                                            </td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-gray-900 dark:text-white">
                                                {formatCurrency(delivery.delivery_charge)}
                                            </td>
                                            <td className="py-3 px-6 text-center">
                                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded border capitalize ${getStatusBadge(delivery.status)}`}>
                                                    {delivery.status.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="py-3 px-6 text-sm text-gray-600 dark:text-gray-400 font-mono">
                                                {new Date(delivery.created_at).toLocaleDateString('en-GB', {
                                                    day: '2-digit',
                                                    month: 'short',
                                                })}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="8" className="py-12 text-center">
                                            <Truck className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No deliveries for this period</p>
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