import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    ArrowLeftRight, 
    Scissors, 
    Combine, 
    Calendar, 
    User, 
    FileText, 
    ArrowLeft 
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

// ─── Helpers ──────────────────────────────────────
const getTypeConfig = (type) => {
    switch (type) {
        case 'transfer':
            return { 
                label: 'Table Transfer', 
                icon: ArrowLeftRight, 
                cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' 
            };
        case 'split':
            return { 
                label: 'Order Split', 
                icon: Scissors, 
                cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' 
            };
        case 'merge':
            return { 
                label: 'Order Merge', 
                icon: Combine, 
                cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
            };
        default:
            return { 
                label: type, 
                icon: FileText, 
                cls: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' 
            };
    }
};

const formatDate = (dateString) => {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// ─── Main Component ───────────────────────────────
export default function TransfersIndex({ transfers }) {
    const transferList = transfers?.data ?? [];

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Orders', href: route('order.orders.index') },
        { label: 'Transfers History', href: route('order.order-transfers.index') },
    ];

    return (
        <AppLayout>
            <Head title="Order Transfers History" />
            
            <div className="space-y-3">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Order Management" 
                        subTitle="Transfers History" 
                        breadcrumbItems={breadcrumbItems} 
                    />
                    <Link href={route('order.orders.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Orders
                        </Button>
                    </Link>
                </div>

                {/* Table Card */}
                <div className="card overflow-hidden">
                    {transferList.length === 0 ? (
                        <div className="text-center py-16">
                            <ArrowLeftRight className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No transfer history found</p>
                            <p className="text-sm text-gray-500 mt-1">Transfer, split, or merge actions will appear here.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px]">
                                <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Date & Time</th>
                                        <th className="table-th">Action Type</th>
                                        <th className="table-th">From Order</th>
                                        <th className="table-th">To Order</th>
                                        <th className="table-th">Remarks</th>
                                        <th className="table-th">Performed By</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {transferList.map((transfer) => {
                                        const typeConfig = getTypeConfig(transfer.type);
                                        const TypeIcon = typeConfig.icon;

                                        return (
                                            <tr key={transfer.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                                                        <Calendar className="w-4 h-4 text-gray-400" />
                                                        {formatDate(transfer.created_at)}
                                                    </div>
                                                </td>
                                                
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${typeConfig.cls}`}>
                                                        <TypeIcon className="w-3.5 h-3.5" />
                                                        {typeConfig.label}
                                                    </span>
                                                </td>

                                                <td className="table-td">
                                                    <Link 
                                                        href={route('order.orders.show', transfer.from_order.id)}
                                                        className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                                    >
                                                        {transfer.from_order.order_no}
                                                    </Link>
                                                </td>

                                                <td className="table-td">
                                                    <Link 
                                                        href={route('order.orders.show', transfer.to_order.id)}
                                                        className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                                                    >
                                                        {transfer.to_order.order_no}
                                                    </Link>
                                                </td>

                                                <td className="table-td">
                                                    <p className="text-sm text-gray-700 dark:text-gray-300 max-w-xs truncate" title={transfer.remarks}>
                                                        {transfer.remarks || '—'}
                                                    </p>
                                                </td>

                                                <td className="table-td">
                                                    <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
                                                        <User className="w-4 h-4 text-gray-400" />
                                                        {transfer.creator?.name || 'System'}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {transfers?.links && transfers.links.length > 3 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing <span className="font-medium">{transfers.from || 0}</span> to <span className="font-medium">{transfers.to || 0}</span> of <span className="font-medium">{transfers.total}</span> results
                            </div>
                            <div className="flex gap-1">
                                {transfers.links.map((link, index) => (
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                                                link.active 
                                                    ? 'bg-primary-600 text-white border-primary-600' 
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
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}