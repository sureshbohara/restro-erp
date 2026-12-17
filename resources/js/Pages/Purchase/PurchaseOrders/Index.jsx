import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, FileText, Filter, Eye, Edit, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    draft:     { label: 'Draft',     cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    approved:  { label: 'Approved',  cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    partial:   { label: 'Partial',   cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    received:  { label: 'Received',  cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function PurchaseOrdersIndex({ purchaseOrders = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const poList = useMemo(() => purchaseOrders?.data ?? [], [purchaseOrders]);

    const applyFilters = () => {
        router.get(
            route('purchase.purchase-orders.index'),
            { search: search.trim(), status: statusFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Purchase & Suppliers', href: '#' },
        { label: 'Purchase Orders', href: route('purchase.purchase-orders.index') },
    ];

    return (
        <AppLayout>
            <Head title="Purchase Orders" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Purchase & Suppliers"
                        subTitle="Purchase Orders"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('purchase.purchase-orders.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Create PO
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by PO number..."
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
                                    router.get(
                                        route('purchase.purchase-orders.index'),
                                        { search: search.trim(), status: e.target.value },
                                        { preserveState: true, preserveScroll: true }
                                    );
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="draft">Draft</option>
                                <option value="approved">Approved</option>
                                <option value="partial">Partial</option>
                                <option value="received">Received</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">PO Number</th>
                                    <th className="table-th">Supplier</th>
                                    <th className="table-th">Order Date</th>
                                    <th className="table-th">Expected Delivery</th>
                                    <th className="table-th text-right">Total Amount</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {poList.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-td text-center py-12">
                                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No purchase orders found
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    poList.map((po) => {
                                        const statusConfig = STATUS_CONFIG[po.status] || STATUS_CONFIG.draft;

                                        return (
                                            <tr key={po.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <Link
                                                        href={route('purchase.purchase-orders.show', po.id)}
                                                        className="font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                                    >
                                                        {po.po_number}
                                                    </Link>
                                                </td>
                                                <td className="table-td text-sm text-gray-900 dark:text-white">
                                                    {po.supplier?.name || '—'}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDate(po.order_date)}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDate(po.expected_delivery_date)}
                                                </td>
                                                <td className="table-td text-right font-mono font-semibold text-gray-900 dark:text-white">
                                                    Rs. {fmtMoney(po.total_amount)}
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusConfig.cls}`}>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                                <td className="table-td text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Link href={route('purchase.purchase-orders.show', po.id)}>
                                                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                                <Eye className="w-4 h-4" />
                                                            </Button>
                                                        </Link>
                                                        {po.status === 'draft' && (
                                                            <Link href={route('purchase.purchase-orders.edit', po.id)}>
                                                                <Button variant="outline" size="sm" className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                                                                    <Edit className="w-4 h-4" />
                                                                </Button>
                                                            </Link>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {purchaseOrders?.links && purchaseOrders.links.length > 3 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing <span className="font-medium">{purchaseOrders.from || 0}</span> to{' '}
                                <span className="font-medium">{purchaseOrders.to || 0}</span> of{' '}
                                <span className="font-medium">{purchaseOrders.total}</span> results
                            </div>
                            <div className="flex gap-1">
                                {purchaseOrders.links.map((link, index) =>
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                                                link.active
                                                    ? 'bg-emerald-600 text-white border-emerald-600'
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