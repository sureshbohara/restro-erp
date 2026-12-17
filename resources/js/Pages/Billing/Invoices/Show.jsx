import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Calendar,
    CheckCircle,
    CreditCard,
    FileText,
    Printer,
    RotateCcw,
    User,
    XCircle,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';

const STATUS_CONFIG = {
    draft:           { label: 'Draft',           cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    issued:          { label: 'Issued',          cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    partially_paid:  { label: 'Partially Paid',  cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    paid:            { label: 'Paid',            cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    refunded:        { label: 'Refunded',        cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    cancelled:       { label: 'Cancelled',       cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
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

export default function InvoiceShow({ invoice }) {
    // ⭐ ADDED: Refund Modal State
    const [showRefundModal, setShowRefundModal] = useState(false);
    const [refundAmount, setRefundAmount] = useState('');
    const [refundReason, setRefundReason] = useState('');
    const [refundProcessing, setRefundProcessing] = useState(false);

    const statusConfig = STATUS_CONFIG[invoice.status] || STATUS_CONFIG.draft;

    const handleReprint = () => {
        router.post(route('billing.invoices.reprint', invoice.id));
    };

    const handleCancel = () => {
        const reason = prompt('Enter reason for cancellation:');
        if (reason) {
            router.post(route('billing.invoices.cancel', invoice.id), { reason });
        }
    };

   
    const handleCreateRefund = (e) => {
        e.preventDefault();

        if (!refundAmount || !refundReason) {
            alert('Please fill all required fields');
            return;
        }

        const amount = parseFloat(refundAmount);
        if (isNaN(amount) || amount <= 0) {
            alert('Please enter a valid refund amount');
            return;
        }

        if (amount > invoice.paid_amount) {
            alert(`Refund amount cannot exceed paid amount (Rs. ${fmtMoney(invoice.paid_amount)})`);
            return;
        }

        setRefundProcessing(true);

        router.post(route('billing.refunds.store'), {
            invoice_id: invoice.id,
            amount: amount,
            reason: refundReason,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setShowRefundModal(false);
                setRefundAmount('');
                setRefundReason('');
                setRefundProcessing(false);
            },
            onError: () => {
                setRefundProcessing(false);
            },
        });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Invoices', href: route('billing.invoices.index') },
        { label: invoice.invoice_no, href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={`Invoice ${invoice.invoice_no}`} />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 print:hidden">
                    <Breadcrumb
                        title="Invoice Details"
                        subTitle={invoice.invoice_no}
                        breadcrumbItems={breadcrumbItems}
                    />

                    <div className="flex gap-2">
                        <Link href={route('billing.invoices.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        <Button variant="secondary" size="sm" onClick={() => window.print()}>
                            <Printer className="w-4 h-4 mr-1.5" /> Print
                        </Button>

               
                        {invoice.status === 'paid' && invoice.paid_amount > 0 && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={() => setShowRefundModal(true)}
                                className="text-purple-600 border-purple-200 hover:bg-purple-50 dark:border-purple-800 dark:hover:bg-purple-900/20"
                            >
                                <RotateCcw className="w-4 h-4 mr-1.5" /> Create Refund
                            </Button>
                        )}

                        {invoice.status !== 'cancelled' && invoice.status !== 'paid' && (
                            <Button
                                variant="secondary"
                                size="sm"
                                onClick={handleCancel}
                                className="text-red-600 border-red-200 hover:bg-red-50"
                            >
                                <XCircle className="w-4 h-4 mr-1.5" /> Cancel
                            </Button>
                        )}
                        <Button variant="outline" size="sm" onClick={handleReprint}>
                            <Printer className="w-4 h-4 mr-1.5" /> Reprint
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2">
                        <div className="card p-4 print:shadow-none print:border print:border-gray-300">
                            <div className="flex items-start justify-between gap-3 mb-4">
                                <div>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                                        Invoice Number
                                    </p>
                                    <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                                        {invoice.invoice_no}
                                    </h1>
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Date: {fmtDate(invoice.invoice_date)}
                                    </p>
                                </div>
                                <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${statusConfig.cls}`}>
                                    {statusConfig.label}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm mb-4">
                                <InfoItem label="Order No" value={invoice.order?.order_no ?? '—'} icon={FileText} />
                                <InfoItem label="Customer" value={invoice.customer?.name ?? 'Walk-in'} icon={User} />
                                <InfoItem label="Created By" value={invoice.creator?.name ?? '—'} icon={User} />
                            </div>

                            <div className="border-t border-gray-200 dark:border-slate-700 my-4"></div>

                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                                <FileText className="w-4 h-4 text-emerald-600" />
                                Items ({invoice.items?.length || 0})
                            </h3>

                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                        <tr>
                                            <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Description</th>
                                            <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Qty</th>
                                            <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Price</th>
                                            <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Discount</th>
                                            <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Tax</th>
                                            <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Total</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                        {invoice.items?.map((item) => (
                                            <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                <td className="py-2 px-3 font-medium text-gray-900 dark:text-white text-sm">
                                                    {item.description}
                                                </td>
                                                <td className="py-2 px-2 text-center text-gray-700 dark:text-gray-300">
                                                    {Number(item.quantity)}
                                                </td>
                                                <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                                                    Rs. {fmtMoney(item.unit_price)}
                                                </td>
                                                <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                                                    {Number(item.discount) > 0 ? `-Rs. ${fmtMoney(item.discount)}` : '—'}
                                                </td>
                                                <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                                                    Rs. {fmtMoney(item.tax_amount)}
                                                </td>
                                                <td className="py-2 px-3 text-right font-semibold text-gray-900 dark:text-white">
                                                    Rs. {fmtMoney(item.total)}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="mt-4 pt-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 rounded-b-lg -mx-4 -mb-4 p-4">
                                <div className="ml-auto max-w-xs space-y-1 text-sm">
                                    <TotalRow label="Sub Total" value={invoice.sub_total} />
                                    <TotalRow label="Service Charge" value={invoice.service_charge} />
                                    <TotalRow label="VAT" value={invoice.vat_amount} />
                                    {invoice.discount_amount > 0 && (
                                        <TotalRow label="Discount" value={-invoice.discount_amount} className="text-red-600 dark:text-red-400" />
                                    )}
                                    {invoice.round_off !== 0 && (
                                        <TotalRow label="Round Off" value={invoice.round_off} className="text-gray-500" />
                                    )}
                                    <div className="flex justify-between pt-2 border-t border-gray-300 dark:border-slate-600 font-bold text-base text-gray-900 dark:text-white">
                                        <span>Total</span>
                                        <span>Rs. {fmtMoney(invoice.total_amount)}</span>
                                    </div>
                                    <TotalRow label="Paid" value={invoice.paid_amount} className="text-emerald-600" />
                                    <TotalRow label="Balance" value={invoice.balance} className={invoice.balance > 0 ? 'text-red-600 font-bold' : 'text-gray-500'} />
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2.5 flex items-center gap-1.5">
                                <CreditCard className="w-4 h-4 text-emerald-600" />
                                Payments
                            </h3>

                            {invoice.payments?.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                                    No payments recorded
                                </p>
                            ) : (
                                <div className="space-y-2">
                                    {invoice.payments.map((payment) => (
                                        <div key={payment.id} className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-mono text-xs text-gray-600 dark:text-gray-400">
                                                    {payment.payment_no}
                                                </span>
                                                <span className="font-bold text-sm text-emerald-600">
                                                    Rs. {fmtMoney(payment.amount)}
                                                </span>
                                            </div>
                                            <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                                                <span className="capitalize">
                                                    {payment.payment_method?.name || '—'}
                                                </span>
                                                <span>
                                                    {fmtDate(payment.payment_date)}
                                                </span>
                                            </div>
                                            {payment.reference_no && (
                                                <p className="text-[10px] text-gray-400 mt-1 font-mono">
                                                    Ref: {payment.reference_no}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {invoice.refunds?.length > 0 && (
                            <div className="card p-4">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2.5 flex items-center gap-1.5">
                                    <XCircle className="w-4 h-4 text-red-600" />
                                    Refunds
                                </h3>
                                <div className="space-y-2">
                                    {invoice.refunds.map((refund) => (
                                        <div key={refund.id} className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="font-mono text-xs text-red-600 dark:text-red-400">
                                                    {refund.refund_no}
                                                </span>
                                                <span className="font-bold text-sm text-red-600">
                                                    -Rs. {fmtMoney(refund.amount)}
                                                </span>
                                            </div>
                                            <p className="text-xs text-red-600 dark:text-red-400 italic">
                                                {refund.reason}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

      
            <Modal
                isOpen={showRefundModal}
                onClose={() => {
                    setShowRefundModal(false);
                    setRefundAmount('');
                    setRefundReason('');
                }}
                title="Create Refund Request"
                size="md"
            >
                <form onSubmit={handleCreateRefund} className="space-y-4">
                 
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Invoice Total</p>
                                <p className="font-bold text-gray-900 dark:text-white">
                                    Rs. {fmtMoney(invoice.total_amount)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Paid Amount</p>
                                <p className="font-bold text-emerald-600">
                                    Rs. {fmtMoney(invoice.paid_amount)}
                                </p>
                            </div>
                            <div className="col-span-2 mt-1 pt-2 border-t border-purple-200 dark:border-purple-800">
                                <p className="text-xs text-gray-500 dark:text-gray-400">Available for Refund</p>
                                <p className="font-bold text-purple-600 dark:text-purple-400">
                                    Rs. {fmtMoney(invoice.paid_amount)}
                                </p>
                            </div>
                        </div>
                    </div>

                
                    <FormInput
                        label="Refund Amount"
                        type="number"
                        step="0.01"
                        min="0.01"
                        max={invoice.paid_amount}
                        value={refundAmount}
                        onChange={(v) => setRefundAmount(v)}
                        required
                        placeholder="0.00"
                    />

                    {/* Reason */}
                    <FormInput
                        label="Reason for Refund"
                        type="textarea"
                        value={refundReason}
                        onChange={(v) => setRefundReason(v)}
                        required
                        rows={3}
                        placeholder="e.g., Customer complained about food quality, wrong order, etc."
                    />

                    {/* Warning */}
                    <div className="p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
                        <p className="text-xs text-amber-800 dark:text-amber-300">
                            <strong>Note:</strong> Once approved, this refund will be deducted from the invoice's paid amount and the invoice status will be updated automatically.
                        </p>
                    </div>

                 
                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setShowRefundModal(false)}
                            disabled={refundProcessing}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={refundProcessing}
                            disabled={refundProcessing || !refundAmount || !refundReason}
                            className="!bg-purple-600 hover:!bg-purple-700"
                        >
                            <RotateCcw className="w-4 h-4 mr-1.5" /> Submit Refund Request
                        </Button>
                    </div>
                </form>
            </Modal>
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
            <p className="font-medium text-gray-900 dark:text-white truncate">
                {value ?? '—'}
            </p>
        </div>
    );
}

function TotalRow({ label, value, className = '' }) {
    return (
        <div className={`flex justify-between text-gray-600 dark:text-gray-400 ${className}`}>
            <span>{label}</span>
            <span className="font-medium">Rs. {fmtMoney(value)}</span>
        </div>
    );
}