import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, FileCheck, CheckCircle, User, TrendingUp, TrendingDown } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    approved: { label: 'Approved', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export default function StockAdjustmentShow({ adjustment }) {
    const statusConfig = STATUS_CONFIG[adjustment.status] || STATUS_CONFIG.draft;

    const handleApprove = () => {
        if (window.confirm('Are you sure you want to approve this adjustment? This will update stock levels.')) {
            router.post(route('inventory.stock-adjustments.approve', adjustment.id), {}, { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Stock Adjustments', href: route('inventory.stock-adjustments.index') },
        { label: adjustment.adjustment_no, href: '#' },
    ];

    const totalItems = adjustment.items?.length || 0;
    const totalDifference = adjustment.items?.reduce((sum, item) => sum + Number(item.difference || 0), 0) || 0;

    return (
        <AppLayout>
            <Head title={`Adjustment: ${adjustment.adjustment_no}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb title="Stock Adjustment" subTitle={adjustment.adjustment_no} breadcrumbItems={breadcrumbItems} />
                    <div className="flex gap-2">
                        <Link href={route('inventory.stock-adjustments.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        {adjustment.status === 'draft' && (
                            <Button variant="primary" size="sm" onClick={handleApprove}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard label="Total Items" value={totalItems} icon={FileCheck} color="blue" />
                    <StatCard label="Net Difference" value={fmtNum(totalDifference)} icon={totalDifference >= 0 ? TrendingUp : TrendingDown} color={totalDifference >= 0 ? 'emerald' : 'red'} />
                    <StatCard label="Store" value={adjustment.store?.name || '—'} icon={FileCheck} color="purple" />
                    <StatCard label="Status" value={statusConfig.label} icon={CheckCircle} color={adjustment.status === 'approved' ? 'emerald' : 'gray'} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <FileCheck className="w-4 h-4 text-emerald-600" />
                                Adjusted Items ({totalItems})
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                        <tr>
                                            <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item</th>
                                            <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">System Qty</th>
                                            <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Physical Qty</th>
                                            <th className="text-center py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Difference</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                        {adjustment.items?.map((item) => {
                                            const diff = Number(item.difference || 0);
                                            return (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                    <td className="py-2 px-3">
                                                        <p className="font-medium text-gray-900 dark:text-white text-sm">{item.item?.name || 'Unknown'}</p>
                                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">{item.item?.sku || '—'}</p>
                                                    </td>
                                                    <td className="py-2 px-2 text-center font-mono text-gray-700 dark:text-gray-300">{fmtNum(item.system_qty)}</td>
                                                    <td className="py-2 px-2 text-center font-mono text-gray-700 dark:text-gray-300">{fmtNum(item.physical_qty)}</td>
                                                    <td className="py-2 px-3 text-center">
                                                        <span className={`inline-flex items-center gap-1 font-mono font-semibold ${diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-red-600' : 'text-gray-500'}`}>
                                                            {diff > 0 ? <TrendingUp className="w-3 h-3" /> : diff < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                                                            {diff > 0 ? '+' : ''}{fmtNum(diff)}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <FileCheck className="w-4 h-4 text-purple-600" />
                                Adjustment Information
                            </h3>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="Adjustment No" value={adjustment.adjustment_no} />
                                <InfoRow label="Store" value={adjustment.store?.name || '—'} />
                                <InfoRow label="Date" value={fmtDate(adjustment.adjustment_date)} />
                                <InfoRow
                                    label="Status"
                                    value={
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusConfig.cls}`}>
                                            {statusConfig.label}
                                        </span>
                                    }
                                />
                                {adjustment.approver && (
                                    <InfoRow
                                        label="Approved By"
                                        value={
                                            <span className="flex items-center gap-1">
                                                <User className="w-3 h-3" /> {adjustment.approver.name}
                                            </span>
                                        }
                                    />
                                )}
                            </div>
                        </div>

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                                <FileCheck className="w-4 h-4 text-amber-600" />
                                Reason
                            </h3>
                            <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">{adjustment.reason || '—'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function StatCard({ label, value, icon: Icon, color = 'emerald' }) {
    const colorClasses = {
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400',
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400',
        red: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400',
        gray: 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400',
    };
    return (
        <div className={`card p-4 border-l-4 ${colorClasses[color]} flex items-center justify-between`}>
            <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
            <Icon className="w-8 h-8 opacity-20" />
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