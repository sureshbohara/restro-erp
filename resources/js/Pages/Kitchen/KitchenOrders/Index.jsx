import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, FileText, Eye, Filter, ChefHat } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending:    { label: 'Pending',    cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    preparing:  { label: 'Preparing',  cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    ready:      { label: 'Ready',      cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    served:     { label: 'Served',     cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
    cancelled:  { label: 'Cancelled',  cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function KitchenOrdersIndex({ orders = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const orderList = useMemo(() => orders?.data ?? [], [orders]);

    const applyFilters = () => {
        router.get(route('kitchen.kitchen-orders.index'), {
            search: search.trim(),
            status: statusFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Kitchen', href: '#' },
        { label: 'Kitchen Orders', href: route('kitchen.kitchen-orders.index') },
    ];

    return (
        <AppLayout>
            <Head title="Kitchen Orders (KOT)" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Kitchen Management"
                        subTitle="Kitchen Orders (KOT)"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('kitchen.kds.index')}>
                        <Button variant="primary" size="md">
                            <ChefHat className="w-4 h-4 mr-1.5" /> Open KDS Screen
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by KOT No or Order No..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>

                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    router.get(route('kitchen.kitchen-orders.index'), {
                                        search: search.trim(),
                                        status: e.target.value,
                                    }, { preserveState: true, preserveScroll: true });
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="preparing">Preparing</option>
                                <option value="ready">Ready</option>
                                <option value="served">Served</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-indigo-50 dark:bg-indigo-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">KOT No</th>
                                    <th className="table-th">Order No</th>
                                    <th className="table-th">Counter</th>
                                    <th className="table-th">Created</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {orderList.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="table-td text-center py-12">
                                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No kitchen orders found
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    orderList.map((order) => {
                                        const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
                                        return (
                                            <tr key={order.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <span className="font-mono font-bold text-gray-900 dark:text-white">
                                                        {order.kot_no}
                                                    </span>
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {order.order?.order_no || '—'}
                                                </td>
                                                <td className="table-td text-sm">
                                                    <span className="inline-flex items-center gap-1 text-gray-900 dark:text-white">
                                                        <ChefHat className="w-4 h-4 text-indigo-500" />
                                                        {order.counter?.name || '—'}
                                                    </span>
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDate(order.created_at)}
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.cls}`}>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                                <td className="table-td text-right">
                                                    <Link href={route('kitchen.kitchen-orders.show', order.id)}>
                                                        <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {orders?.links && orders.links.length > 3 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing <span className="font-medium">{orders.from || 0}</span> to{' '}
                                <span className="font-medium">{orders.to || 0}</span> of{' '}
                                <span className="font-medium">{orders.total}</span> results
                            </div>
                            <div className="flex gap-1">
                                {orders.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                                                link.active
                                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600'
                                            }`}
                                        />
                                    ) : (
                                        <span
                                            key={index}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className="px-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-slate-700 text-gray-400 cursor-not-allowed"
                                        />
                                    )
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}