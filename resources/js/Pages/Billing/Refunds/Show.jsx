import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle,
    Clock,
    CreditCard,
    FileText,
    RotateCcw,
    User,
    XCircle,
    AlertTriangle,
    DollarSign,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending:   { label: 'Pending',   cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    approved:  { label: 'Approved',  cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    completed: { label: 'Completed', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    rejected:  { label: 'Rejected',  cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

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

const fmtDateOnly = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function RefundShow({ refund }) {
    const statusConfig = STATUS_CONFIG[refund.status] || STATUS_CONFIG.pending;

    const handleApprove = () => {
        if (window.confirm('Are you sure you want to approve this refund? This will process the refund immediately and update the invoice.')) {
            router.post(route('billing.refunds.approve', refund.id), {}, {
                preserveScroll: true,
            });
        }
    };

    const handleReject = () => {
        if (window.confirm('Are you sure you want to reject this refund request?')) {
            router.post(route('billing.refunds.reject', refund.id), {}, {
                preserveScroll: true,
            });
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Refunds', href: route('billing.refunds.index') },
        { label: refund.refund_no, href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={`Refund ${refund.refund_no}`} />

            <div className="space-y-3">
      
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 print:hidden">
                    <Breadcrumb
                        title="Refund Details"
                        subTitle={refund.refund_no}
                        breadcrumbItems={breadcrumbItems}
                    />

                    <div className="flex gap-2">
                        <Link href={route('billing.refunds.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Refunds
                            </Button>
                        </Link>

                    
                        {refund.status === 'pending' && (
                            <>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={handleApprove}
                                    className="!bg-emerald-600 hover:!bg-emerald-700"
                                >
                                    <CheckCircle className="w-4 h-4 mr-1.5" /> Approve Refund
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={handleReject}
                                    className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <XCircle className="w-4 h-4 mr-1.5" /> Reject
                                </Button>
                            </>
                        )}
                    </div>
                </div>

            
                {refund.status === 'pending' && (
                    <div className="flex items-start gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                        <Clock className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-yellow-800 dark:text-yellow-300">
                                Awaiting Approval
                            </p>
                            <p className="text-xs text-yellow-700 dark:text-yellow-400 mt-1">
                                This refund request is pending approval. Once approved, the refund amount will be deducted from the invoice's paid amount.
                            </p>
                        </div>
                    </div>
                )}

                {refund.status === 'completed' && (
                    <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                        <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                                Refund Completed
                            </p>
                            <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                                This refund has been successfully processed. The invoice has been updated accordingly.
                            </p>
                        </div>
                    </div>
                )}

                {refund.status === 'rejected' && (
                    <div className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                        <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                        <div>
                            <p className="text-sm font-medium text-red-800 dark:text-red-300">
                                Refund Rejected
                            </p>
                            <p className="text-xs text-red-700 dark:text-red-400 mt-1">
                                This refund request has been rejected. No changes have been made to the invoice.
                            </p>
                        </div>
                    </div>
                )}

      
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
           
                    <div className="lg:col-span-2">
                        <div className="card p-4 print:shadow-none print:border print:border-gray-300">
                  
                            <div className="flex items-start justify-between gap-3 mb-4">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                                        Refund Number
                                    </p>
                                    <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                                        {refund.refund_no}
                                    </h1>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Created: {fmtDate(refund.created_at)}
                                    </p>
                                </div>
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusConfig.cls}`}>
                                    {statusConfig.label}
                                </span>
                            </div>

                       
                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
                                <InfoItem 
                                    label="Refund Date" 
                                    value={fmtDateOnly(refund.refund_date)} 
                                    icon={Calendar} 
                                />
                                <InfoItem 
                                    label="Amount" 
                                    value={`Rs. ${fmtMoney(refund.amount)}`} 
                                    icon={DollarSign}
                                    className="text-red-600 dark:text-red-400 font-bold"
                                />
                                <InfoItem 
                                    label="Approved By" 
                                    value={refund.approver?.name ?? '—'} 
                                    icon={User} 
                                />
                            </div>

                            {/* Reason Section */}
                            <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                <p className="text-[10px] font-medium text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1">
                                    <AlertTriangle className="w-3 h-3" /> Reason for Refund
                                </p>
                                <p className="text-sm text-amber-700 dark:text-amber-400">
                                    {refund.reason || '—'}
                                </p>
                            </div>

                   
                            {refund.invoice && (
                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="font-semibold text-sm text-gray-900 dark:text-white flex items-center gap-1.5">
                                            <FileText className="w-4 h-4 text-emerald-600" />
                                            Related Invoice
                                        </h3>
                                        <Link href={route('billing.invoices.show', refund.invoice.id)}>
                                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                <FileText className="w-4 h-4 mr-1.5" /> View Invoice
                                            </Button>
                                        </Link>
                                    </div>

                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                                        <InfoItem label="Invoice No" value={refund.invoice.invoice_no} icon={FileText} />
                                        <InfoItem label="Order No" value={refund.invoice.order?.order_no ?? '—'} icon={FileText} />
                                        <InfoItem label="Customer" value={refund.invoice.customer?.name ?? 'Walk-in'} icon={User} />
                                        <InfoItem label="Invoice Date" value={fmtDateOnly(refund.invoice.invoice_date)} icon={Calendar} />
                                    </div>

                                    <div className="mt-3 p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                        <div className="grid grid-cols-3 gap-3 text-sm">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Total Amount</p>
                                                <p className="font-bold text-gray-900 dark:text-white">
                                                    Rs. {fmtMoney(refund.invoice.total_amount)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Paid Amount</p>
                                                <p className="font-bold text-emerald-600">
                                                    Rs. {fmtMoney(refund.invoice.paid_amount)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Balance</p>
                                                <p className={`font-bold ${refund.invoice.balance > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                                                    Rs. {fmtMoney(refund.invoice.balance)}
                                                </p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

      
                            {refund.payment && (
                                <div className="border-t border-gray-200 dark:border-slate-700 pt-4 mt-4">
                                    <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                        <CreditCard className="w-4 h-4 text-emerald-600" />
                                        Original Payment
                                    </h3>

                                    <div className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Payment No</p>
                                                <p className="font-mono font-bold text-gray-900 dark:text-white text-xs">
                                                    {refund.payment.payment_no}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Amount</p>
                                                <p className="font-bold text-emerald-600">
                                                    Rs. {fmtMoney(refund.payment.amount)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Method</p>
                                                <p className="font-medium text-gray-900 dark:text-white capitalize">
                                                    {refund.payment.payment_method?.name ?? '—'}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Date</p>
                                                <p className="font-medium text-gray-900 dark:text-white">
                                                    {fmtDateOnly(refund.payment.payment_date)}
                                                </p>
                                            </div>
                                        </div>
                                        {refund.payment.reference_no && (
                                            <div className="mt-2 pt-2 border-t border-gray-200 dark:border-slate-700">
                                                <p className="text-xs text-gray-500 dark:text-gray-400">Reference No</p>
                                                <p className="font-mono text-xs text-gray-700 dark:text-gray-300">
                                                    {refund.payment.reference_no}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

      
                    <div className="space-y-3">
                        {/* Refund Summary Card */}
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <RotateCcw className="w-4 h-4 text-purple-600" />
                                Refund Summary
                            </h3>

                            <div className="space-y-3">
                                <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Refund Amount</p>
                                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                        Rs. {fmtMoney(refund.amount)}
                                    </p>
                                </div>

                                <div className="space-y-2 text-sm">
                                    <Row label="Status">
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${statusConfig.cls}`}>
                                            {statusConfig.label}
                                        </span>
                                    </Row>
                                    <Row label="Refund Date">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {fmtDateOnly(refund.refund_date)}
                                        </span>
                                    </Row>
                                    <Row label="Created At">
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {fmtDate(refund.created_at)}
                                        </span>
                                    </Row>
                                    {refund.approver && (
                                        <Row label="Approved By">
                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {refund.approver.name}
                                            </span>
                                        </Row>
                                    )}
                                </div>
                            </div>
                        </div>

                 
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Clock className="w-4 h-4 text-emerald-600" />
                                Timeline
                            </h3>

                            <ul className="space-y-3 text-sm">
                                <TimelineItem 
                                    label="Refund Created" 
                                    time={fmtDate(refund.created_at)} 
                                    done={true} 
                                />
                                <TimelineItem 
                                    label="Approved" 
                                    time={refund.status === 'completed' || refund.status === 'approved' ? fmtDate(refund.updated_at) : 'Pending'} 
                                    done={refund.status === 'completed' || refund.status === 'approved'} 
                                />
                                <TimelineItem 
                                    label="Completed" 
                                    time={refund.status === 'completed' ? fmtDate(refund.updated_at) : 'Pending'} 
                                    done={refund.status === 'completed'} 
                                />
                            </ul>
                        </div>

                
                        {refund.status === 'pending' && (
                            <div className="card p-4">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                    <AlertTriangle className="w-4 h-4 text-amber-600" />
                                    Quick Actions
                                </h3>

                                <div className="space-y-2">
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        onClick={handleApprove}
                                        className="w-full !bg-emerald-600 hover:!bg-emerald-700"
                                    >
                                        <CheckCircle className="w-4 h-4 mr-1.5" /> Approve Refund
                                    </Button>
                                    <Button
                                        variant="secondary"
                                        size="sm"
                                        onClick={handleReject}
                                        className="w-full text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        <XCircle className="w-4 h-4 mr-1.5" /> Reject Refund
                                    </Button>
                                </div>

                                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-3 text-center">
                                    Approving will deduct Rs. {fmtMoney(refund.amount)} from the invoice
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

// ─── Helper Components ──────────────────────────────────────

function InfoItem({ label, value, icon: Icon, className = '' }) {
    return (
        <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 flex items-center gap-1">
                {Icon && <Icon className="w-3 h-3" />}
                {label}
            </p>
            <p className={`font-medium text-gray-900 dark:text-white truncate ${className}`}>
                {value ?? '—'}
            </p>
        </div>
    );
}

function Row({ label, children }) {
    return (
        <div className="flex justify-between items-center gap-2">
            <span className="text-gray-500 dark:text-gray-400">{label}</span>
            {children}
        </div>
    );
}

function TimelineItem({ label, time, done = false }) {
    return (
        <li className="flex items-start gap-3">
            <div className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${
                done ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-gray-600'
            }`} />
            <div className="flex-1">
                <p className={`text-sm font-medium ${
                    done ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
                }`}>
                    {label}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    {time}
                </p>
            </div>
        </li>
    );
}