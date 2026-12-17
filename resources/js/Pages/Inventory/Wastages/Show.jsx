import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, AlertTriangle, Calendar, User, Store, Package } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const TYPE_CONFIG = {
    wastage: { label: 'Wastage', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    damage: { label: 'Damage', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    expired: { label: 'Expired', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
};

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function WastageShow({ wastage }) {
    const typeConfig = TYPE_CONFIG[wastage.type] || TYPE_CONFIG.wastage;

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Wastages', href: route('inventory.wastages.index') },
        { label: 'Wastage Details', href: '#' },
    ];

    return (
        <AppLayout>
            <Head title="Wastage Details" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb title="Wastage Details" subTitle="Record Information" breadcrumbItems={breadcrumbItems} />
                    <Link href={route('inventory.wastages.index')}>
                        <Button variant="secondary" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2">
                        <div className="card p-4">
                            <div className="flex items-start justify-between mb-4">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">Wastage Record</p>
                                    <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">{wastage.item?.name || 'Unknown Item'}</h1>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Date: {fmtDate(wastage.wastage_date)}</p>
                                </div>
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold capitalize ${typeConfig.cls}`}>
                                    {typeConfig.label}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                                <InfoItem label="Item SKU" value={wastage.item?.sku || '—'} icon={Package} />
                                <InfoItem label="Store" value={wastage.store?.name || '—'} icon={Store} />
                                <InfoItem label="Quantity" value={fmtNum(wastage.quantity)} icon={Package} />
                                <InfoItem label="Unit" value={wastage.item?.unit?.name || wastage.item?.unit?.symbol || '—'} />
                            </div>

                            {wastage.reason && (
                                <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                    <p className="text-[10px] font-medium text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1">
                                        <AlertTriangle className="w-3 h-3" /> Reason
                                    </p>
                                    <p className="text-sm text-amber-700 dark:text-amber-400 whitespace-pre-wrap">{wastage.reason}</p>
                                </div>
                            )}

                            <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">Cost Impact</h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                    <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Cost Lost</p>
                                        <p className="text-2xl font-bold text-red-600 dark:text-red-400">Rs. {fmtMoney(wastage.cost)}</p>
                                    </div>
                                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Quantity Wasted</p>
                                        <p className="text-2xl font-bold text-amber-600 dark:text-amber-400">{fmtNum(wastage.quantity)}</p>
                                    </div>
                                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Type</p>
                                        <p className="text-lg font-bold text-purple-600 dark:text-purple-400 capitalize">{typeConfig.label}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-emerald-600" />
                                Record Information
                            </h3>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="Wastage Date" value={fmtDate(wastage.wastage_date)} />
                                <InfoRow label="Store" value={wastage.store?.name || '—'} />
                                <InfoRow
                                    label="Type"
                                    value={
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${typeConfig.cls}`}>
                                            {typeConfig.label}
                                        </span>
                                    }
                                />
                                {wastage.creator && (
                                    <InfoRow
                                        label="Recorded By"
                                        value={
                                            <span className="flex items-center gap-1">
                                                <User className="w-3 h-3" /> {wastage.creator.name}
                                            </span>
                                        }
                                    />
                                )}
                                <InfoRow label="Created At" value={fmtDate(wastage.created_at)} />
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
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 flex items-center gap-1">
                {Icon && <Icon className="w-3 h-3" />}
                {label}
            </p>
            <p className="font-medium text-gray-900 dark:text-white truncate">{value ?? '—'}</p>
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100 dark:border-slate-800 last:border-0">
            <span className="text-gray-500 dark:text-gray-400 text-xs">{label}</span>
            <div className="text-right text-gray-900 dark:text-white text-xs">{value}</div>
        </div>
    );
}