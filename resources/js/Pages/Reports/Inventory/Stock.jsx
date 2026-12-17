import React from 'react';
import { Head, Link } from '@inertiajs/react';
import {
    Package,
    AlertTriangle,
    DollarSign,
    Download,
    CheckCircle2,
    XCircle,
    Warehouse,
    Trash2,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function StockReport({ items = [], summary = {} }) {
    const tabs = [
        { label: 'Stock', href: 'reports.inventory.stock', icon: Warehouse },
        { label: 'Wastage', href: 'reports.inventory.wastage', icon: Trash2 },
    ];

    const getStockBadge = (status) => {
        const styles = {
            ok: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            low: 'bg-amber-50 text-amber-700 border-amber-200',
            out: 'bg-red-50 text-red-700 border-red-200',
        };
        const icons = { ok: CheckCircle2, low: AlertTriangle, out: XCircle };
        const Icon = icons[status];
        return { style: styles[status], Icon };
    };

    const statCards = [
        {
            label: 'Total Items',
            value: summary.total_items || 0,
            icon: Package,
            color: 'blue',
        },
        {
            label: 'Low Stock',
            value: summary.low_stock || 0,
            icon: AlertTriangle,
            color: 'amber',
        },
        {
            label: 'Out of Stock',
            value: summary.out_of_stock || 0,
            icon: XCircle,
            color: 'red',
        },
        {
            label: 'Total Value',
            value: formatCurrency(summary.total_value),
            icon: DollarSign,
            color: 'emerald',
        },
    ];

    return (
        <AppLayout>
            <Head title="Stock Report" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="Inventory Stock"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Stock Report', href: '#' },
                        ]}
                    />
                    <Link
                        href={route('reports.inventory.export')}
                        className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg text-sm font-medium"
                    >
                        <Download className="w-4 h-4" />
                        Export CSV
                    </Link>
                </div>

                {/* Tabs */}
                <ReportTabs tabs={tabs} />

                {/* Summary Cards */}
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

                {/* Items Table */}
                <div className="card overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Package className="w-5 h-5 text-primary-600" />
                            Stock Items
                        </h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="table-th">SKU</th>
                                    <th className="table-th">Name</th>
                                    <th className="table-th">Category</th>
                                    <th className="table-th text-right">Stock</th>
                                    <th className="table-th text-right">Reorder</th>
                                    <th className="table-th text-right">Value</th>
                                    <th className="table-th text-center">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {items.length > 0 ? (
                                    items.map((item) => {
                                        const { style, Icon } = getStockBadge(
                                            item.stock_status
                                        );
                                        return (
                                            <tr
                                                key={item.id}
                                                className="table-row-hover"
                                            >
                                                <td className="table-td font-mono">
                                                    {item.sku}
                                                </td>
                                                <td className="table-td font-medium text-gray-900 dark:text-white">
                                                    {item.name}
                                                </td>
                                                <td className="table-td">
                                                    {item.category || '—'}
                                                </td>
                                                <td className="table-td text-right font-bold">
                                                    {Number(
                                                        item.current_stock
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="table-td text-right">
                                                    {Number(
                                                        item.reorder_level
                                                    ).toFixed(2)}
                                                </td>
                                                <td className="table-td text-right font-semibold text-emerald-600">
                                                    {formatCurrency(
                                                        item.stock_value
                                                    )}
                                                </td>
                                                <td className="table-td text-center">
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded border ${style}`}
                                                    >
                                                        <Icon className="w-3 h-3" />
                                                        {item.stock_status.toUpperCase()}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="7"
                                            className="table-td text-center py-12"
                                        >
                                            <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">
                                                No items found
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