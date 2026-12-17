import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Search, PackageCheck, Filter, Eye, Truck } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    approved: { label: 'Approved', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    posted: { label: 'Posted', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
};

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function GrnsIndex({ grns = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const grnList = useMemo(() => grns?.data ?? [], [grns]);

    const applyFilters = () => {
        router.get(
            route('purchase.grns.index'),
            { search: search.trim(), status: statusFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Purchase & Suppliers', href: '#' },
        { label: 'Goods Receipts (GRN)', href: route('purchase.grns.index') },
    ];

    return (
        <AppLayout>
            <Head title="Goods Receipts (GRN)" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Purchase & Suppliers"
                        subTitle="Goods Receipts (GRN)"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('purchase.grns.create')}>
                        <Button variant="primary" size="md">
                            <Truck className="w-4 h-4 mr-1.5" /> Create GRN
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by GRN number or challan..."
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
                                        route('purchase.grns.index'),
                                        { search: search.trim(), status: e.target.value },
                                        { preserveState: true, preserveScroll: true }
                                    );
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="draft">Draft</option>
                                <option value="approved">Approved</option>
                                <option value="posted">Posted</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">GRN Number</th>
                                    <th className="table-th">Purchase Order</th>
                                    <th className="table-th">Store</th>
                                    <th className="table-th">Receive Date</th>
                                    <th className="table-th">Challan No</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {grnList.length === 0 ? (
                                    <tr>
                                        <td colSpan="7" className="table-td text-center py-12">
                                            <PackageCheck className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No goods receipts found
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    grnList.map((grn) => {
                                        const statusConfig = STATUS_CONFIG[grn.status] || STATUS_CONFIG.draft;
                                        return (
                                            <tr key={grn.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <Link
                                                        href={route('purchase.grns.show', grn.id)}
                                                        className="font-mono font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                                    >
                                                        {grn.grn_number}
                                                    </Link>
                                                </td>
                                                <td className="table-td text-sm">
                                                    <Link
                                                        href={route('purchase.purchase-orders.show', grn.purchase_order?.id)}
                                                        className="font-mono text-xs text-gray-700 dark:text-gray-300 hover:underline"
                                                    >
                                                        {grn.purchase_order?.po_number || '—'}
                                                    </Link>
                                                </td>
                                                <td className="table-td text-sm text-gray-900 dark:text-white">
                                                    {grn.store?.name || '—'}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDate(grn.receive_date)}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 font-mono">
                                                    {grn.challan_number || '—'}
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusConfig.cls}`}>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                                <td className="table-td text-right">
                                                    <Link href={route('purchase.grns.show', grn.id)}>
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
                </div>
            </div>
        </AppLayout>
    );
}