import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    Banknote,
    Calendar,
    CheckCircle,
    CreditCard,
    FileText,
    Pause,
    Play,
    Printer,
    QrCode,
    Receipt,
    Smartphone,
    Trash2,
    User,
    Utensils,
    Wallet,
    XCircle,
} from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';

const PAYMENT_ICONS = {
    cash: Banknote,
    card: CreditCard,
    esewa: Wallet,
    khalti: Smartphone,
    fonepay: Smartphone,
    nepalpay: Wallet,
    qr: QrCode,
};

const ORDER_STATUS = {
    draft:      { label: 'Draft',      cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    hold:       { label: 'On Hold',    cls: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
    confirmed:  { label: 'Confirmed',  cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    in_kitchen: { label: 'In Kitchen', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    ready:      { label: 'Ready',      cls: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400' },
    served:     { label: 'Served',     cls: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400' },
    billed:     { label: 'Billed',     cls: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' },
    paid:       { label: 'Paid',       cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled:  { label: 'Cancelled',  cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const PAYMENT_STATUS = {
    unpaid:  'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
    partial: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    paid:    'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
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

const titleCase = (s) =>
    (s || '').replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

export default function OrderShow({ order }) {
    const [showCancel, setShowCancel] = useState(false);
    const [cancelReason, setCancelReason] = useState('');
    const [voidItemId, setVoidItemId] = useState(null);
    const [voidReason, setVoidReason] = useState('');
    const [processing, setProcessing] = useState(false);

    const items = useMemo(() => order?.items ?? [], [order]);
    const statusBadge = ORDER_STATUS[order?.status] ?? ORDER_STATUS.draft;
    const paymentStatusKey = order?.payment_status ?? 'unpaid';
    const paymentBadge = PAYMENT_STATUS[paymentStatusKey] ?? PAYMENT_STATUS.unpaid;
    const PaymentIcon = PAYMENT_ICONS[order?.payment_method?.toLowerCase()] || Wallet;

    const subTotal = Number(order?.sub_total ?? 0);
    const serviceCharge = Number(order?.service_charge ?? 0);
    const vatAmount = Number(order?.vat_amount ?? 0);
    const discountAmount = Number(order?.discount_amount ?? 0);
    const totalAmount = Number(order?.total_amount ?? 0);
    const paidAmount = Number(order?.paid_amount ?? 0);
    const balance = Number(order?.balance ?? 0);
    const changeToReturn = Math.max(0, paidAmount - totalAmount);
    const isLocked = ['paid', 'cancelled'].includes(order?.status);

    const runAction = (url, payload = {}) => {
        setProcessing(true);
        router.post(url, payload, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handleHold = () => {
        if (window.confirm('Place this order on hold?')) {
            runAction(route('order.orders.hold', order.id));
        }
    };

    const handleResume = () => runAction(route('order.orders.resume', order.id));

    const handleConfirm = () => {
        if (window.confirm('Confirm this order and send to kitchen?')) {
            runAction(route('order.orders.confirm', order.id));
        }
    };

    // ⭐⭐⭐ Mark as Served handler
    const handleComplete = () => {
        if (window.confirm('Mark this order as served/completed? This will free up the table for cleaning.')) {
            runAction(route('order.orders.complete', order.id));
        }
    };

    const handleCancel = () => {
        if (!cancelReason.trim()) return;
        router.post(
            route('order.orders.cancel', order.id),
            { cancellation_reason: cancelReason.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setShowCancel(false);
                    setCancelReason('');
                },
            }
        );
    };

    const openVoidModal = (itemId) => {
        setVoidItemId(itemId);
        setVoidReason('');
    };

    const handleVoidItem = () => {
        if (!voidItemId || !voidReason.trim()) return;
        router.post(
            route('order.orders.void-item', voidItemId),
            { void_reason: voidReason.trim() },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setVoidItemId(null);
                    setVoidReason('');
                },
            }
        );
    };

    const handlePrint = () => window.print();

    return (
        <AppLayout>
            <Head title={`Order ${order?.order_no ?? ''}`} />

            <div className="space-y-3 print:space-y-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 print:hidden">
                    <Breadcrumb
                        title="Order Details"
                        subTitle={order.order_no}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Orders', href: route('order.orders.index') },
                            { label: order.order_no, href: '#' },
                        ]}
                    />

                    <div className="flex gap-2">
                        <Link href={route('order.orders.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        <Button variant="secondary" size="sm" onClick={handlePrint}>
                            <Printer className="w-4 h-4 mr-1.5" /> Print / PDF
                        </Button>
                    </div>
                </div>


                {!isLocked && (
                    <div className="card p-2.5 flex flex-wrap gap-2 print:hidden">
                                      {order.status === 'draft' && (
                            <Button variant="primary" size="sm" onClick={handleConfirm} disabled={processing}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Confirm
                            </Button>
                        )}

                 
                        {['confirmed', 'in_kitchen', 'ready'].includes(order.status) && (
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={handleComplete}
                                disabled={processing}
                                className="bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
                            >
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Mark as Served
                            </Button>
                        )}

               
                        {['draft', 'confirmed'].includes(order.status) && (
                            <Button variant="secondary" size="sm" onClick={handleHold} disabled={processing}>
                                <Pause className="w-4 h-4 mr-1.5" /> Hold
                            </Button>
                        )}

              
                        {order.status === 'hold' && (
                            <Button variant="primary" size="sm" onClick={handleResume} disabled={processing}>
                                <Play className="w-4 h-4 mr-1.5" /> Resume
                            </Button>
                        )}

                 
                        <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setShowCancel(true)}
                            disabled={processing}
                            className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            <XCircle className="w-4 h-4 mr-1.5" /> Cancel
                        </Button>
                    </div>
                )}

           
                {isLocked && order.invoice && (
                    <div className="card p-2.5 flex gap-2 print:hidden">
                        <Link href={route('billing.invoices.show', order.invoice.id)}>
                            <Button variant="primary" size="sm">
                                <FileText className="w-4 h-4 mr-1.5" /> View Invoice
                            </Button>
                        </Link>
                    </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                
                    <div className="lg:col-span-2">
                        <div className="card p-4 print:shadow-none print:border print:border-gray-300 h-full flex flex-col">
                            <div className="flex items-start justify-between gap-3 mb-3">
                                <div className="min-w-0">
                                    <h2 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                                        {order.order_no}
                                    </h2>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {fmtDate(order.created_at)}
                                    </p>
                                </div>
                                <div className="flex flex-col items-end gap-1 flex-shrink-0">
                                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-semibold ${statusBadge.cls}`}>
                                        {statusBadge.label}
                                    </span>
                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${paymentBadge}`}>
                                        {titleCase(paymentStatusKey)}
                                    </span>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm mb-3">
                                <InfoItem label="Type" value={titleCase(order.order_type)} icon={Utensils} />
                                <InfoItem label="Table" value={order.table?.name ?? '—'} />
                                <InfoItem label="Waiter" value={order.waiter?.name ?? '—'} icon={User} />
                                <InfoItem label="Guests" value={order.guest_count ?? 1} />
                            </div>

                            {order.customer && (
                                <div className="mb-3">
                                    <InfoItem label="Customer" value={order.customer.name ?? '—'} />
                                </div>
                            )}

                            {order.order_notes && (
                                <div className="mb-4 p-2.5 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
                                    <p className="text-[10px] font-medium text-yellow-800 dark:text-yellow-300 mb-0.5">
                                        Order Notes
                                    </p>
                                    <p className="text-xs text-yellow-700 dark:text-yellow-400">
                                        {order.order_notes}
                                    </p>
                                </div>
                            )}

                            <div className="border-t border-gray-200 dark:border-slate-700 my-2"></div>

                            <div className="flex-1 flex flex-col min-h-0">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                                    <Receipt className="w-4 h-4 text-emerald-600" />
                                    Items ({items.length})
                                </h3>

                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                            <tr>
                                                <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Qty</th>
                                                <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Price</th>
                                                <th className="text-right py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Discount</th>
                                                <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Total</th>
                                                {!isLocked && <th className="w-8 print:hidden"></th>}
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                            {items.map((item) => (
                                                <tr
                                                    key={item.id}
                                                    className={`hover:bg-gray-50 dark:hover:bg-slate-800/50 ${
                                                        item.is_voided ? 'opacity-50 line-through' : ''
                                                    }`}
                                                >
                                                    <td className="py-2 px-3">
                                                        <p className="font-medium text-gray-900 dark:text-white text-sm">
                                                            {item.menu_item?.name ?? 'Unknown'}
                                                            {item.variant && (
                                                                <span className="text-xs text-gray-500 ml-1">
                                                                    ({item.variant.name})
                                                                </span>
                                                            )}
                                                        </p>
                                                        {item.modifiers?.length > 0 && (
                                                            <div className="mt-0.5 flex flex-wrap gap-1">
                                                                {item.modifiers.map((m) => (
                                                                    <span
                                                                        key={m.id}
                                                                        className="text-[10px] px-1 py-0.5 bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-400 rounded"
                                                                    >
                                                                        {m.modifier?.name} (+{fmtMoney(m.price)})
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                        {item.notes && (
                                                            <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5 italic">
                                                                {item.notes}
                                                            </p>
                                                        )}
                                                        {item.is_voided && (
                                                            <p className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">
                                                                Voided: {item.void_reason ?? '—'}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="py-2 px-2 text-center text-gray-700 dark:text-gray-300">
                                                        {Number(item.quantity)}
                                                    </td>
                                                    <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                                                        Rs. {fmtMoney(item.unit_price)}
                                                    </td>
                                                    <td className="py-2 px-2 text-right text-gray-700 dark:text-gray-300">
                                                        {Number(item.discount) > 0
                                                            ? `-Rs. ${fmtMoney(item.discount)}`
                                                            : '—'}
                                                    </td>
                                                    <td className="py-2 px-3 text-right font-semibold text-gray-900 dark:text-white">
                                                        Rs. {fmtMoney(item.total_price)}
                                                    </td>
                                                    {!isLocked && (
                                                        <td className="py-2 px-2 text-right print:hidden">
                                                            {!item.is_voided && (
                                                                <button
                                                                    onClick={() => openVoidModal(item.id)}
                                                                    className="p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded"
                                                                    title="Void item"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </button>
                                                            )}
                                                        </td>
                                                    )}
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50 rounded-b-lg -mx-4 -mb-4 p-4">
                                    <div className="ml-auto max-w-xs space-y-1 text-sm">
                                        <TotalRow label="Sub Total" value={subTotal} />
                                        <TotalRow label="Service Charge" value={serviceCharge} />
                                        <TotalRow label="VAT" value={vatAmount} />
                                        {discountAmount > 0 && (
                                            <TotalRow
                                                label="Discount"
                                                value={-discountAmount}
                                                className="text-red-600 dark:text-red-400"
                                            />
                                        )}
                                        <div className="flex justify-between pt-2 border-t border-gray-300 dark:border-slate-600 font-bold text-base text-gray-900 dark:text-white">
                                            <span>Total</span>
                                            <span>Rs. {fmtMoney(totalAmount)}</span>
                                        </div>
                                        <TotalRow label="Paid" value={paidAmount} className="text-emerald-600" />
                                        {balance > 0 && (
                                            <TotalRow label="Balance" value={balance} className="text-red-600 font-bold" />
                                        )}
                                        {changeToReturn > 0 && (
                                            <TotalRow
                                                label="Change"
                                                value={changeToReturn}
                                                className="text-blue-600 font-bold"
                                            />
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                  
                    <div className="space-y-3">
                        <div className="card p-4 print:shadow-none print:border print:border-gray-300 flex flex-col gap-4 h-full">
                            <div>
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2.5 flex items-center gap-1.5">
                                    <PaymentIcon className="w-4 h-4 text-emerald-600" />
                                    Payment Info
                                </h3>

                                <div className="space-y-2 text-sm">
                                    <Row label="Method">
                                        <span className="font-medium text-gray-900 dark:text-white capitalize">
                                            {titleCase(order.payment_method) || '—'}
                                        </span>
                                    </Row>

                                    {order.payment_reference && (
                                        <Row label="Reference">
                                            <span className="font-mono text-[10px] text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-slate-700 px-1.5 py-0.5 rounded">
                                                {order.payment_reference}
                                            </span>
                                        </Row>
                                    )}

                                    <Row label="Status">
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${paymentBadge}`}>
                                            {titleCase(paymentStatusKey)}
                                        </span>
                                    </Row>
                                </div>

                                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-slate-700 space-y-1.5">
                                    <Row label="Paid">
                                        <span className="font-semibold text-emerald-600">
                                            Rs. {fmtMoney(paidAmount)}
                                        </span>
                                    </Row>
                                    <Row label="Balance">
                                        <span className={`font-semibold ${balance > 0 ? 'text-red-600' : 'text-gray-500'}`}>
                                            Rs. {fmtMoney(balance)}
                                        </span>
                                    </Row>
                                </div>
                            </div>

                            <div className="border-t border-gray-200 dark:border-slate-700 my-1"></div>

                            <div className="flex-1">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2.5 flex items-center gap-1.5">
                                    <Calendar className="w-4 h-4 text-emerald-600" />
                                    Timeline
                                </h3>

                                <ul className="space-y-2 text-sm">
                                    <TimelineItem label="Created"   at={order.created_at} />
                                    <TimelineItem label="Confirmed" at={order.confirmed_at} />
                                    <TimelineItem label="Served"    at={order.served_at} />
                                    <TimelineItem label="Paid"      at={order.paid_at} />
                                    {order.cancelled_at && (
                                        <TimelineItem label="Cancelled" at={order.cancelled_at} danger />
                                    )}
                                </ul>

                                {order.cancellation_reason && (
                                    <div className="mt-3 p-2 bg-red-50 dark:bg-red-900/20 rounded">
                                        <p className="text-[10px] text-red-600 dark:text-red-400">
                                            <strong>Reason:</strong> {order.cancellation_reason}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

        
            <Modal
                isOpen={showCancel}
                onClose={() => {
                    setShowCancel(false);
                    setCancelReason('');
                }}
                title="Cancel Order"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Cancel <strong>{order.order_no}</strong>? This cannot be undone.
                    </p>
                    <textarea
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        rows="3"
                        placeholder="Reason for cancellation (required)"
                        className="inputClass"
                    />
                    <div className="flex gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setShowCancel(false);
                                setCancelReason('');
                            }}
                            className="flex-1"
                        >
                            No
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleCancel}
                            disabled={!cancelReason.trim()}
                            className="flex-1 !bg-red-600 hover:!bg-red-700"
                        >
                            Confirm Cancel
                        </Button>
                    </div>
                </div>
            </Modal>

      
            <Modal
                isOpen={!!voidItemId}
                onClose={() => {
                    setVoidItemId(null);
                    setVoidReason('');
                }}
                title="Void Item"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Void this item? It will be removed from the total.
                    </p>
                    <textarea
                        value={voidReason}
                        onChange={(e) => setVoidReason(e.target.value)}
                        rows="3"
                        placeholder="Reason for voiding (required)"
                        className="inputClass"
                    />
                    <div className="flex gap-2">
                        <Button
                            variant="secondary"
                            onClick={() => {
                                setVoidItemId(null);
                                setVoidReason('');
                            }}
                            className="flex-1"
                        >
                            No
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleVoidItem}
                            disabled={!voidReason.trim()}
                            className="flex-1 !bg-red-600 hover:!bg-red-700"
                        >
                            Confirm Void
                        </Button>
                    </div>
                </div>
            </Modal>
        </AppLayout>
    );
}

// ─── Sub-Components ────────────────────────────────────────

function InfoItem({ label, value, icon: Icon }) {
    return (
        <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 flex items-center gap-1">
                {Icon && <Icon className="w-3 h-3" />}
                {label}
            </p>
            <p className="font-medium text-gray-900 dark:text-white capitalize truncate">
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

function Row({ label, children }) {
    return (
        <div className="flex justify-between items-center gap-2">
            <span className="text-gray-500 dark:text-gray-400">{label}</span>
            {children}
        </div>
    );
}

function TimelineItem({ label, at, danger = false }) {
    const done = !!at;
    const dotColor = danger
        ? 'bg-red-500'
        : done
        ? 'bg-emerald-500'
        : 'bg-gray-300 dark:bg-slate-600';

    return (
        <li className="flex items-start gap-2">
            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${dotColor}`} />
            <div className="flex-1 min-w-0">
                <p className={`font-medium text-sm ${done ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                    {label}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400">
                    {done ? fmtDate(at) : 'Pending'}
                </p>
            </div>
        </li>
    );
}