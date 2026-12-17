import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft, Globe, User, Phone, MapPin, Clock, Package,
    CheckCircle, XCircle, Truck, ChefHat, FileText, ExternalLink,
    CreditCard, Banknote, Wallet, Smartphone
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

// ─── Status Configuration ───────────────────────────────────
const STATUS_CONFIG = {
    new:        { label: 'New',        cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    accepted:   { label: 'Accepted',   cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    preparing:  { label: 'Preparing',  cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    dispatched: { label: 'Dispatched', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    completed:  { label: 'Completed',  cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    cancelled:  { label: 'Cancelled',  cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

// ─── Source Icons ───────────────────────────────────────────
const SOURCE_ICONS = {
    foodmandu: '🍔',
    pathao:    '🛵',
    website:   '🌐',
    app:       '📱',
    default:   '🛒',
};

// ─── Formatters ─────────────────────────────────────────────
const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    }) : '—';

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

// ─── Main Component ─────────────────────────────────────────
export default function OnlineOrderShow({ order }) {
    const [processing, setProcessing] = useState(false);
    
    const config = STATUS_CONFIG[order?.status] || STATUS_CONFIG.new;
    const sourceIcon = SOURCE_ICONS[order?.source?.toLowerCase()] || SOURCE_ICONS.default;
    
    // Extract nested order data
    const nestedOrder = order?.order;
    const items = nestedOrder?.items ?? [];
    const customer = nestedOrder?.customer;

    // ─── Action Handlers ────────────────────────────────────
    const runAction = (routeName, confirmMsg = null) => {
        if (confirmMsg && !window.confirm(confirmMsg)) return;
        
        setProcessing(true);
        router.post(route(routeName, order.id), {}, {
            preserveScroll: true,
            onFinish: () => setProcessing(false),
        });
    };

    const handleAccept = () =>
        runAction('online.online-orders.accept', 'Accept this online order?');

    const handleCancel = () =>
        runAction('online.online-orders.cancel', 'Cancel this online order? This cannot be undone.');

    // ─── Breadcrumb ─────────────────────────────────────────
    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Online Orders', href: route('online.online-orders.index') },
        { label: order?.external_order_id || `#${order?.id}`, href: '#' },
    ];

    // ─── Render ─────────────────────────────────────────────
    return (
        <AppLayout>
            <Head title={`Online Order ${order?.external_order_id || '#' + order?.id}`} />
            
            <div className="space-y-4">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Online Order Details"
                        subTitle={order?.external_order_id || `#${order?.id}`}
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Link href={route('online.online-orders.index')}>
                        <Button variant="secondary" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    
               
                    <div className="lg:col-span-2 space-y-4">
                        <div className="card p-6">
                            
                    
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Globe className="w-5 h-5 text-blue-600" /> Online Order Information
                                </h3>
                                
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <InfoRow 
                                        label="External Order ID" 
                                        value={order?.external_order_id || '—'} 
                                        icon={FileText} 
                                    />
                                    <InfoRow 
                                        label="Source" 
                                        value={
                                            <span className="inline-flex items-center gap-1.5">
                                                <span>{sourceIcon}</span>
                                                <span className="capitalize">{order?.source || '—'}</span>
                                            </span>
                                        } 
                                        icon={ExternalLink} 
                                    />
                                    <InfoRow 
                                        label="Customer Name" 
                                        value={order?.customer_name || '—'} 
                                        icon={User} 
                                    />
                                    <InfoRow 
                                        label="Customer Phone" 
                                        value={order?.customer_phone || '—'} 
                                        icon={Phone} 
                                    />
                                    {order?.delivery_address && (
                                        <div className="md:col-span-2">
                                            <InfoRow 
                                                label="Delivery Address" 
                                                value={order.delivery_address} 
                                                icon={MapPin} 
                                            />
                                        </div>
                                    )}
                                    <InfoRow 
                                        label="Total Amount" 
                                        value={`Rs. ${fmtMoney(order?.total_amount)}`} 
                                        icon={CreditCard} 
                                    />
                                    <InfoRow 
                                        label="Status" 
                                        value={
                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${config.cls}`}>
                                                {config.label}
                                            </span>
                                        } 
                                    />
                                </div>
                            </div>

                           
                            <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

                         
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Package className="w-5 h-5 text-emerald-600" /> 
                                    Order Items 
                                    {nestedOrder && (
                                        <span className="text-sm font-normal text-gray-500">
                                            (Order #{nestedOrder.order_no || nestedOrder.id})
                                        </span>
                                    )}
                                </h3>

                                {items.length > 0 ? (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                                <tr>
                                                    <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item Name</th>
                                                    <th className="text-center py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Qty</th>
                                                    <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Price</th>
                                                    <th className="text-right py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Total</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                                {items.map((item) => (
                                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                        <td className="py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">
                                                            {item.menu_item?.name || item.name || 'Unknown Item'}
                                                            {item.variant && (
                                                                <span className="text-xs text-gray-500 ml-1">
                                                                    ({item.variant.name})
                                                                </span>
                                                            )}
                                                            {item.notes && (
                                                                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5 italic">
                                                                    Note: {item.notes}
                                                                </p>
                                                            )}
                                                        </td>
                                                        <td className="py-2 px-3 text-center text-sm text-gray-700 dark:text-gray-300 font-mono">
                                                            {Number(item.quantity)}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-sm text-gray-700 dark:text-gray-300 font-mono">
                                                            Rs. {fmtMoney(item.unit_price)}
                                                        </td>
                                                        <td className="py-2 px-3 text-right text-sm font-semibold text-gray-900 dark:text-white font-mono">
                                                            Rs. {fmtMoney(item.total_price)}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <Package className="w-12 h-12 mx-auto mb-2 text-gray-400 opacity-30" />
                                        <p className="text-sm text-gray-500 italic">
                                            No items linked to this order yet.
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            Items will appear once the order is linked to a POS order.
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

          
                    <div className="space-y-4">
                        <div className="card p-6">
                            
                   
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-purple-600" /> Status & Actions
                                </h3>
                                
                                <div className="mb-4">
                                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium capitalize ${config.cls}`}>
                                        {config.label}
                                    </span>
                                </div>

                                <div className="space-y-2">
                            
                                    {order?.status === 'new' && (
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={handleAccept}
                                            disabled={processing}
                                            className="w-full justify-center"
                                        >
                                            <CheckCircle className="w-4 h-4 mr-1.5" /> Accept Order
                                        </Button>
                                    )}

     
                                    {['new', 'accepted'].includes(order?.status) && (
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={handleCancel}
                                            disabled={processing}
                                            className="w-full justify-center bg-red-600 hover:bg-red-700 text-white border-red-600"
                                        >
                                            <XCircle className="w-4 h-4 mr-1.5" /> Cancel Order
                                        </Button>
                                    )}

                               
                                    {['preparing', 'dispatched', 'completed'].includes(order?.status) && (
                                        <div className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                            <p className="text-xs text-gray-600 dark:text-gray-400 text-center">
                                                This order is being processed.
                                            </p>
                                        </div>
                                    )}

                                    {order?.status === 'cancelled' && (
                                        <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
                                            <p className="text-xs text-red-600 dark:text-red-400 text-center font-medium">
                                                This order has been cancelled.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                     
                            <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

               
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <User className="w-4 h-4 text-blue-600" /> Customer Details
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <InfoRow label="Name" value={order?.customer_name || '—'} />
                                    <InfoRow label="Phone" value={order?.customer_phone || '—'} />
                                    {order?.delivery_address && (
                                        <InfoRow label="Address" value={order.delivery_address} />
                                    )}
                                </div>
                            </div>

                       
                            <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

                       
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-amber-600" /> Timeline
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <TimelineItem 
                                        label="Order Received" 
                                        at={order?.created_at} 
                                        icon={Globe}
                                    />
                                    <TimelineItem 
                                        label="Accepted" 
                                        at={order?.accepted_at || (order?.status !== 'new' && order?.created_at ? '—' : null)} 
                                        icon={CheckCircle}
                                    />
                                    <TimelineItem 
                                        label="Completed" 
                                        at={order?.completed_at} 
                                        icon={CheckCircle}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

// ─── Sub-Components ─────────────────────────────────────────

function InfoRow({ label, value, icon: Icon }) {
    return (
        <div className="flex justify-between items-start gap-2 py-1.5 border-b border-gray-100 dark:border-slate-800 last:border-0">
            <span className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1.5">
                {Icon && <Icon className="w-3.5 h-3.5" />} {label}
            </span>
            <div className="text-right text-gray-900 dark:text-white text-sm font-medium break-words">
                {value || '—'}
            </div>
        </div>
    );
}

function TimelineItem({ label, at, icon: Icon }) {
    const done = !!at;
    return (
        <div className="flex items-start gap-2">
            <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                done ? 'bg-emerald-500' : 'bg-gray-300 dark:bg-slate-600'
            }`} />
            <div className="flex-1 min-w-0">
                <p className={`font-medium text-sm flex items-center gap-1.5 ${
                    done ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'
                }`}>
                    {Icon && <Icon className="w-3 h-3" />}
                    {label}
                </p>
                <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                    {done ? fmtDate(at) : 'Pending'}
                </p>
            </div>
        </div>
    );
}