import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, FileText, Clock, AlertTriangle, CheckCircle, ChefHat, Hash } from 'lucide-react';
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
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const fmtQty = (q) => Number(q).toLocaleString('en-US', { maximumFractionDigits: 0 });

export default function KitchenOrderShow({ order }) {
    const statusConfig = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Kitchen Orders', href: route('kitchen.kitchen-orders.index') },
        { label: order.kot_no, href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={`KOT: ${order.kot_no}`} />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Kitchen" subTitle={order.kot_no} breadcrumbItems={breadcrumbItems} />
                    <Link href={route('kitchen.kitchen-orders.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    <div className="lg:col-span-2">
                        <div className="card overflow-hidden">
                            <div className="p-5 border-b border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                                            Kitchen Order Ticket
                                        </p>
                                        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                                            {order.kot_no}
                                        </h1>
                                    </div>
                                    <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${statusConfig.cls}`}>
                                        {statusConfig.label}
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                    <InfoItem label="Order No" value={order.order?.order_no || '—'} icon={Hash} />
                                    <InfoItem label="Counter" value={order.counter?.name || '—'} icon={ChefHat} />
                                    <InfoItem label="Created" value={fmtDate(order.created_at)} icon={Clock} />
                                    <InfoItem label="Elapsed" value={`${order.elapsed_minutes}m / ${order.estimated_minutes}m`} />
                                </div>
                            </div>

                            {order.notes && (
                                <div className="px-5 py-3 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800">
                                    <p className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                                        <AlertTriangle className="w-3.5 h-3.5" /> {order.notes}
                                    </p>
                                </div>
                            )}

                            <div className="p-5">
                                <div className="flex items-center justify-between mb-3">
                                    <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <FileText className="w-4 h-4 text-indigo-500" />
                                        Items
                                    </h2>
                                    <span className="text-xs font-black px-2 py-0.5 rounded-full bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300">
                                        {order.items?.length || 0} {order.items?.length === 1 ? 'item' : 'items'}
                                    </span>
                                </div>

                                {order.items?.length === 0 ? (
                                    <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                                        No items in this KOT
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {order.items.map((item) => {
                                            const isReady = item.status === 'ready';
                                            return (
                                                <div
                                                    key={item.id}
                                                    className={`flex items-center gap-4 p-3 rounded-xl border transition-all ${
                                                        isReady
                                                            ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700'
                                                            : 'bg-white dark:bg-slate-700/50 border-gray-200 dark:border-slate-600'
                                                    }`}
                                                >
                                                    <span className={`text-xl font-black w-10 text-center flex-shrink-0 ${
                                                        isReady ? 'text-emerald-600' : 'text-gray-900 dark:text-white'
                                                    }`}>
                                                        {fmtQty(item.order_item?.quantity || 1)}
                                                    </span>

                                                    <div className="flex-1 min-w-0">
                                                        <p className={`font-semibold text-sm truncate ${
                                                            isReady ? 'text-emerald-700 dark:text-emerald-400 line-through' : 'text-gray-900 dark:text-white'
                                                        }`}>
                                                            {item.order_item?.menu_item?.name || 'Unknown Item'}
                                                        </p>
                                                        {item.notes && (
                                                            <p className="text-[11px] text-red-600 dark:text-red-400 mt-0.5 font-medium italic">
                                                                ⚠ {item.notes}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold flex-shrink-0 ${
                                                        isReady
                                                            ? 'bg-emerald-500 text-white'
                                                            : 'bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300'
                                                    }`}>
                                                        {isReady ? '✓ Ready' : item.status}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="card p-5">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                <Clock className="w-4 h-4 text-indigo-500" />
                                Timeline
                            </h3>
                            <div className="space-y-3">
                                <TimelineItem label="Created" time={fmtDate(order.created_at)} done={true} />
                                <TimelineItem label="Started" time={order.started_at ? fmtDate(order.started_at) : 'Pending'} done={!!order.started_at} />
                                <TimelineItem label="Ready" time={order.ready_at ? fmtDate(order.ready_at) : 'Pending'} done={!!order.ready_at} />
                                <TimelineItem label="Served" time={order.served_at ? fmtDate(order.served_at) : 'Pending'} done={!!order.served_at} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function InfoItem({ label, value, icon: Icon }) {
    return (
        <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1">
                {Icon && <Icon className="w-3 h-3" />}
                {label}
            </p>
            <p className="font-medium text-gray-900 dark:text-white">
                {value ?? '—'}
            </p>
        </div>
    );
}

function TimelineItem({ label, time, done }) {
    return (
        <div className="flex items-start gap-3">
            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                done ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
            }`} />
            <div className="flex-1">
                <p className={`text-sm font-medium ${
                    done ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'
                }`}>
                    {label}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {time}
                </p>
            </div>
        </div>
    );
}