import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Edit,
    FileText,
    CheckCircle,
    XCircle,
    Truck,
    Package,
    Calculator,
    User,
    Calendar,
    AlertTriangle,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';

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

const round2 = (n) => Math.round(n * 100) / 100;

export default function PurchaseOrderShow({ purchaseOrder }) {
    const [showActionModal, setShowActionModal] = useState(null);
    const [processing, setProcessing] = useState(false);

    const statusConfig = STATUS_CONFIG[purchaseOrder.status] || STATUS_CONFIG.draft;

    const handleApprove = () => {
        setProcessing(true);
        router.post(route('purchase.purchase-orders.approve', purchaseOrder.id), {}, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setShowActionModal(null);
            },
        });
    };

    const handleCancel = () => {
        setProcessing(true);
        router.post(route('purchase.purchase-orders.cancel', purchaseOrder.id), {}, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setShowActionModal(null);
            },
        });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Purchase Orders', href: route('purchase.purchase-orders.index') },
        { label: purchaseOrder.po_number, href: '#' },
    ];

    const totalItems = purchaseOrder.items?.length || 0;
    const totalReceived = purchaseOrder.items?.reduce(
        (sum, item) => sum + Number(item.received_quantity || 0),
        0
    ) || 0;
    const totalOrdered = purchaseOrder.items?.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
    ) || 0;

    const calculatedSubTotal = purchaseOrder.items?.reduce(
        (sum, item) => sum + Number(item.total_price || 0),
        0
    ) || 0;

    const safeSubTotal = (Number(purchaseOrder.sub_total) > 0) 
        ? Number(purchaseOrder.sub_total) 
        : calculatedSubTotal;

    const safeVat = (Number(purchaseOrder.vat_amount) > 0) 
        ? Number(purchaseOrder.vat_amount) 
        : round2(safeSubTotal * 0.13);

    const safeDiscount = Number(purchaseOrder.discount) || 0;

    const safeTotal = round2(safeSubTotal + safeVat - safeDiscount);

    return (
        <AppLayout>
            <Head title={`PO: ${purchaseOrder.po_number}`} />

            <div className="space-y-3 print:space-y-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 print:hidden">
                    <Breadcrumb
                        title="Purchase Order Details"
                        subTitle={purchaseOrder.po_number}
                        breadcrumbItems={breadcrumbItems}
                    />

                    <div className="flex gap-2">
                        <Link href={route('purchase.purchase-orders.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>

                        {purchaseOrder.status === 'draft' && (
                            <>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    onClick={() => setShowActionModal('approve')}
                                >
                                    <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                                </Button>
                                <Link href={route('purchase.purchase-orders.edit', purchaseOrder.id)}>
                                    <Button variant="secondary" size="sm">
                                        <Edit className="w-4 h-4 mr-1.5" /> Edit
                                    </Button>
                                </Link>
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setShowActionModal('cancel')}
                                    className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    <XCircle className="w-4 h-4 mr-1.5" /> Cancel
                                </Button>
                            </>
                        )}

                        {(purchaseOrder.status === 'approved' || purchaseOrder.status === 'partial') && (
                            <Link
                                href={route('purchase.grns.create', { purchase_order_id: purchaseOrder.id })}
                            >
                                <Button variant="primary" size="sm">
                                    <Truck className="w-4 h-4 mr-1.5" /> Create GRN
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard
                        label="Total Amount"
                        value={`Rs. ${fmtMoney(safeTotal)}`}
                        icon={Calculator}
                        color="emerald"
                    />
                    <StatCard
                        label="Total Items"
                        value={totalItems}
                        icon={Package}
                        color="blue"
                    />
                    <StatCard
                        label="Received / Ordered"
                        value={`${totalReceived} / ${totalOrdered}`}
                        icon={Truck}
                        color="purple"
                    />
                    <StatCard
                        label="Status"
                        value={statusConfig.label}
                        icon={FileText}
                        color={purchaseOrder.status === 'received' ? 'emerald' : purchaseOrder.status === 'cancelled' ? 'red' : 'amber'}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2 space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Package className="w-4 h-4 text-emerald-600" />
                                Order Items ({totalItems})
                            </h3>

                            {totalItems === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    <Package className="w-12 h-12 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm">No items in this purchase order.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                            <tr>
                                                <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Ordered</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Received</th>
                                                <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Unit Price</th>
                                                <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Total</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                            {purchaseOrder.items?.map((item) => {
                                                const received = Number(item.received_quantity || 0);
                                                const ordered = Number(item.quantity || 0);
                                                const isComplete = received >= ordered;

                                                return (
                                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                        <td className="py-2 px-3">
                                                            <p className="font-medium text-gray-900 dark:text-white text-sm">
                                                                {item.item?.name || 'Unknown'}
                                                            </p>
                                                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                                                                {item.item?.sku || '—'}
                                                            </p>
                                                        </td>
                                                        <td className="py-2 px-2 text-center font-mono text-gray-700 dark:text-gray-300">
                                                            {Number(item.quantity).toFixed(3)}
                                                        </td>
                                                        <td className="py-2 px-2 text-center">
                                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-mono font-medium ${
                                                                isComplete
                                                                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                                    : received > 0
                                                                    ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                                    : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                                            }`}>
                                                                {received.toFixed(3)}
                                                            </span>
                                                        </td>
                                                        <td className="py-2 px-2 text-right font-mono text-gray-700 dark:text-gray-300">
                                                            Rs. {fmtMoney(item.unit_price)}
                                                        </td>
                                                        <td className="py-2 px-3 text-right font-semibold text-gray-900 dark:text-white font-mono">
                                                            Rs. {fmtMoney(item.total_price)}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                        <tfoot className="bg-emerald-50 dark:bg-emerald-900/10 border-t-2 border-emerald-200 dark:border-emerald-800">
                                            <tr>
                                                <td colSpan="4" className="py-2 px-3 text-right font-bold text-gray-900 dark:text-white text-sm">
                                                    Sub Total:
                                                </td>
                                                <td className="py-2 px-3 text-right font-bold text-gray-900 dark:text-white font-mono">
                                                    Rs. {fmtMoney(safeSubTotal)}
                                                </td>
                                            </tr>
                                            <tr>
                                                <td colSpan="4" className="py-2 px-3 text-right font-bold text-gray-900 dark:text-white text-sm">
                                                    VAT (13%):
                                                </td>
                                                <td className="py-2 px-3 text-right font-bold text-gray-900 dark:text-white font-mono">
                                                    Rs. {fmtMoney(safeVat)}
                                                </td>
                                            </tr>
                                            {safeDiscount > 0 && (
                                                <tr>
                                                    <td colSpan="4" className="py-2 px-3 text-right font-bold text-red-600 text-sm">
                                                        Discount:
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-bold text-red-600 font-mono">
                                                        -Rs. {fmtMoney(safeDiscount)}
                                                    </td>
                                                </tr>
                                            )}
                                            <tr>
                                                <td colSpan="4" className="py-2 px-3 text-right font-bold text-gray-900 dark:text-white text-base">
                                                    Grand Total:
                                                </td>
                                                <td className="py-2 px-3 text-right font-bold text-emerald-600 dark:text-emerald-400 font-mono text-base">
                                                    Rs. {fmtMoney(safeTotal)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>

                        {purchaseOrder.grns && purchaseOrder.grns.length > 0 && (
                            <div className="card p-4">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                    <Truck className="w-4 h-4 text-purple-600" />
                                    Goods Received Notes ({purchaseOrder.grns.length})
                                </h3>
                                <div className="space-y-2">
                                    {purchaseOrder.grns.map((grn) => (
                                        <Link
                                            key={grn.id}
                                            href={route('purchase.grns.show', grn.id)}
                                            className="block p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-700 transition-colors"
                                        >
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                                                        {grn.grn_number}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                                        Received: {fmtDate(grn.receive_date)}
                                                    </p>
                                                </div>
                                                <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                                                    grn.status === 'posted'
                                                        ? 'bg-emerald-100 text-emerald-700'
                                                        : grn.status === 'approved'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-gray-100 text-gray-700'
                                                }`}>
                                                    {grn.status}
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <User className="w-4 h-4 text-purple-600" />
                                Supplier Information
                            </h3>
                            {purchaseOrder.supplier ? (
                                <Link
                                    href={route('purchase.suppliers.index')}
                                    className="block p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800 hover:border-purple-400 transition-colors"
                                >
                                    <p className="font-bold text-purple-700 dark:text-purple-300">
                                        {purchaseOrder.supplier.name}
                                    </p>
                                    {purchaseOrder.supplier.phone && (
                                        <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                                            📞 {purchaseOrder.supplier.phone}
                                        </p>
                                    )}
                                </Link>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400 italic">No supplier linked.</p>
                            )}
                        </div>

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-blue-600" />
                                Order Information
                            </h3>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="Order Date" value={fmtDate(purchaseOrder.order_date)} />
                                <InfoRow label="Expected Delivery" value={fmtDate(purchaseOrder.expected_delivery_date)} />
                                <InfoRow label="Branch" value={purchaseOrder.branch?.name || '—'} />
                                {purchaseOrder.approver && (
                                    <InfoRow label="Approved By" value={purchaseOrder.approver.name} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={showActionModal === 'approve'}
                onClose={() => setShowActionModal(null)}
                title="Approve Purchase Order"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Are you sure you want to approve <strong>{purchaseOrder.po_number}</strong>?
                    </p>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setShowActionModal(null)} className="flex-1" disabled={processing}>
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleApprove}
                            isLoading={processing}
                            className="flex-1 !bg-blue-600 hover:!bg-blue-700"
                        >
                            Confirm Approve
                        </Button>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={showActionModal === 'cancel'}
                onClose={() => setShowActionModal(null)}
                title="Cancel Purchase Order"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Are you sure you want to cancel <strong>{purchaseOrder.po_number}</strong>? This action cannot be undone.
                    </p>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setShowActionModal(null)} className="flex-1" disabled={processing}>
                            No
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleCancel}
                            isLoading={processing}
                            className="flex-1 !bg-red-600 hover:!bg-red-700"
                        >
                            Yes, Cancel
                        </Button>
                    </div>
                </div>
            </Modal>
        </AppLayout>
    );
}

function StatCard({ label, value, icon: Icon, color = 'emerald' }) {
    const colorClasses = {
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400',
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400',
        amber: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400',
        red: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400',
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