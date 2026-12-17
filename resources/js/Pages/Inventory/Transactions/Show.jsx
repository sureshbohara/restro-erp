import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, FileText, Store, User, Package, DollarSign } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const TYPE_CONFIG = {
    in: { label: 'Stock In', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    out: { label: 'Stock Out', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    transfer_in: { label: 'Transfer In', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    transfer_out: { label: 'Transfer Out', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    adjustment: { label: 'Adjustment', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    wastage: { label: 'Wastage', cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    damage: { label: 'Damage', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    recipe_deduction: { label: 'Recipe Deduction', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

export default function TransactionShow({ transaction }) {
    const typeConfig = TYPE_CONFIG[transaction.type] || TYPE_CONFIG.in;

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Transactions', href: route('inventory.transactions.index') },
        { label: transaction.transaction_no, href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={`Transaction: ${transaction.transaction_no}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb title="Transaction Details" subTitle={transaction.transaction_no} breadcrumbItems={breadcrumbItems} />
                    <Link href={route('inventory.transactions.index')}>
                        <Button variant="secondary" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2 space-y-3">
                        <div className="card p-6">
                            <div className="flex items-start justify-between mb-6">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                                        <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{transaction.transaction_no}</h1>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{fmtDate(transaction.transaction_date)}</p>
                                    </div>
                                </div>
                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium capitalize ${typeConfig.cls}`}>
                                    {typeConfig.label}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <InfoCard label="Quantity" value={fmtNum(transaction.quantity)} icon={Package} />
                                <InfoCard label="Unit Cost" value={`Rs. ${fmtMoney(transaction.unit_cost)}`} icon={DollarSign} />
                                <InfoCard label="Total Cost" value={`Rs. ${fmtMoney(transaction.total_cost)}`} icon={DollarSign} highlight />
                                <InfoCard label="Reference" value={transaction.reference_type ? `${transaction.reference_type} #${transaction.reference_id}` : 'Direct Entry'} />
                            </div>

                            {transaction.remarks && (
                                <div className="mt-6 p-4 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-2">Remarks</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap">{transaction.remarks}</p>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Package className="w-4 h-4 text-emerald-600" />
                                Item Information
                            </h3>
                            {transaction.item ? (
                                <div className="space-y-2">
                                    <InfoRow label="Name" value={transaction.item.name} />
                                    <InfoRow label="SKU" value={transaction.item.sku} />
                                </div>
                            ) : <p className="text-sm text-gray-500 italic">No item linked.</p>}
                        </div>

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Store className="w-4 h-4 text-blue-600" />
                                Store Information
                            </h3>
                            {transaction.store ? (
                                <div className="space-y-2">
                                    <InfoRow label="Name" value={transaction.store.name} />
                                    <InfoRow label="Code" value={transaction.store.code} />
                                </div>
                            ) : <p className="text-sm text-gray-500 italic">No store linked.</p>}
                        </div>

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <User className="w-4 h-4 text-purple-600" />
                                Recorded By
                            </h3>
                            {transaction.creator ? (
                                <div className="space-y-2">
                                    <InfoRow label="Name" value={transaction.creator.name} />
                                    <InfoRow label="Date" value={fmtDate(transaction.created_at)} />
                                </div>
                            ) : <p className="text-sm text-gray-500 italic">System / Unknown</p>}
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function InfoCard({ label, value, icon: Icon, highlight = false }) {
    return (
        <div className={`p-4 rounded-lg border ${highlight ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800' : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700'}`}>
            <div className="flex items-center gap-2 mb-1">
                {Icon && <Icon className={`w-4 h-4 ${highlight ? 'text-emerald-600' : 'text-gray-500'}`} />}
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">{label}</p>
            </div>
            <p className={`text-lg font-semibold ${highlight ? 'text-emerald-700 dark:text-emerald-400' : 'text-gray-900 dark:text-white'}`}>{value}</p>
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100 dark:border-slate-800 last:border-0">
            <span className="text-gray-500 dark:text-gray-400 text-xs">{label}</span>
            <div className="text-right text-gray-900 dark:text-white text-sm font-medium">{value}</div>
        </div>
    );
}