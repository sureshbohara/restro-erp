import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft, Truck, User, MapPin, Phone, Clock, Package,
    CheckCircle, XCircle, Navigation, FileText
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const STATUS_CONFIG = {
    pending: { label: 'Pending', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    assigned: { label: 'Assigned', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    on_way: { label: 'On Way', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    delivered: { label: 'Delivered', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtDate = (d) =>
    d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

export default function DeliveryShow({ delivery }) {
    const config = STATUS_CONFIG[delivery.status] || STATUS_CONFIG.pending;

    const handleDispatch = () => {
        if (window.confirm('Are you sure you want to dispatch this delivery?')) {
            router.post(route('delivery.deliveries.dispatch', delivery.id), {}, { preserveScroll: true });
        }
    };

    const handleMarkDelivered = () => {
        if (window.confirm('Mark this delivery as delivered?')) {
            router.post(route('delivery.deliveries.delivered', delivery.id), {}, { preserveScroll: true });
        }
    };

    const handleCancel = () => {
        if (window.confirm('Are you sure you want to cancel this delivery?')) {
            router.post(route('delivery.deliveries.cancel', delivery.id), {}, { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Deliveries', href: route('delivery.deliveries.index') },
        { label: `Delivery #${delivery.id}`, href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={`Delivery #${delivery.id}`} />
            <div className="space-y-4">
          
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Delivery Details" subTitle={`#${delivery.id}`} breadcrumbItems={breadcrumbItems} />
                    <Link href={route('delivery.deliveries.index')}>
                        <Button variant="secondary" size="sm">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to List
                        </Button>
                    </Link>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                    
         
                    <div className="lg:col-span-2">
                        <div className="card p-6">
                            
                   
                            <div className="mb-6">
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Truck className="w-5 h-5 text-blue-600" /> Delivery Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <InfoRow label="Receiver Name" value={delivery.receiver_name || '—'} icon={User} />
                                    <InfoRow label="Receiver Phone" value={delivery.receiver_phone || '—'} icon={Phone} />
                                    <div className="md:col-span-2">
                                        <InfoRow label="Delivery Address" value={delivery.delivery_address || '—'} icon={MapPin} />
                                    </div>
                                    <InfoRow label="Delivery Zone" value={delivery.zone?.name || '—'} icon={MapPin} />
                                    <InfoRow label="Delivery Charge" value={`Rs. ${fmtMoney(delivery.delivery_charge)}`} icon={FileText} />
                                    {delivery.notes && (
                                        <div className="md:col-span-2 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                                            <p className="text-xs font-medium text-amber-800 dark:text-amber-300 mb-1 flex items-center gap-1">
                                                <FileText className="w-3 h-3" /> Notes
                                            </p>
                                            <p className="text-sm text-amber-700 dark:text-amber-400 whitespace-pre-wrap">{delivery.notes}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

             
                            <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

                
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                                    <Package className="w-5 h-5 text-emerald-600" /> Order Items (Order #{delivery.order_id})
                                </h3>
                                {delivery.order?.items && delivery.order.items.length > 0 ? (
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
                                                {delivery.order.items.map((item) => (
                                                    <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                        <td className="py-2 px-3 text-sm font-medium text-gray-900 dark:text-white">
                                                            {item.menu_item?.name || item.name || 'Unknown Item'}
                                                        </td>
                                                        <td className="py-2 px-3 text-center text-sm text-gray-700 dark:text-gray-300 font-mono">
                                                            {item.quantity}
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
                                    <p className="text-sm text-gray-500 italic">No items found for this order.</p>
                                )}
                            </div>
                        </div>
                    </div>

            
                    <div>
                        <div className="card p-6">
                            
                         
                            <div className="mb-6">
                                
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <Navigation className="w-4 h-4 text-purple-600" /> Status & Actions
                                    <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium capitalize ${config.cls}`}>
                                        {config.label}
                                    </span>
                                </h3>
                             
                                <div className="space-y-2">
                                    {delivery.status === 'assigned' && (
                                        <Button variant="primary" size="sm" onClick={handleDispatch} className="w-full justify-center">
                                            <Truck className="w-4 h-4 mr-1.5" /> Dispatch Rider
                                        </Button>
                                    )}
                                    {delivery.status === 'on_way' && (
                                        <Button variant="primary" size="sm" onClick={handleMarkDelivered} className="w-full justify-center">
                                            <CheckCircle className="w-4 h-4 mr-1.5" /> Mark as Delivered
                                        </Button>
                                    )}
                                    {!['delivered', 'cancelled'].includes(delivery.status) && (
                                        <Button
                                            variant="danger"
                                            size="sm"
                                            onClick={handleCancel}
                                            className="w-full justify-center bg-red-600 hover:bg-red-700 text-white border-red-600"
                                        >
                                            <XCircle className="w-4 h-4 mr-1.5" /> Cancel Delivery
                                        </Button>
                                    )}
                                </div>
                            </div>

                  
                            <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

                 
                            <div className="mb-6">
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <User className="w-4 h-4 text-blue-600" /> Assigned Rider
                                </h3>
                                {delivery.rider ? (
                                    <div className="space-y-2 text-sm">
                                        <InfoRow label="Name" value={delivery.rider.name} />
                                        <InfoRow label="Phone" value={delivery.rider.phone || '—'} />
                                        <InfoRow label="Vehicle" value={delivery.rider.vehicle_no || '—'} />
                                    </div>
                                ) : (
                                    <p className="text-sm text-gray-500 italic">No rider assigned yet.</p>
                                )}
                            </div>

                           
                            <div className="border-t border-gray-200 dark:border-slate-700 my-6"></div>

                    
                            <div>
                                <h3 className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-amber-600" /> Timeline
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <InfoRow label="Created At" value={fmtDate(delivery.created_at)} />
                                    <InfoRow label="Dispatched At" value={fmtDate(delivery.dispatched_at)} />
                                    <InfoRow label="Delivered At" value={fmtDate(delivery.delivered_at)} />
                                    <InfoRow label="Est. Minutes" value={`${delivery.estimated_minutes} mins`} />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}

function InfoRow({ label, value, icon: Icon }) {
    return (
        <div className="flex justify-between items-start gap-2 py-1.5 border-b border-gray-100 dark:border-slate-800 last:border-0">
            <span className="text-gray-500 dark:text-gray-400 text-xs flex items-center gap-1.5">
                {Icon && <Icon className="w-3.5 h-3.5" />} {label}
            </span>
            <div className="text-right text-gray-900 dark:text-white text-sm font-medium break-words">{value}</div>
        </div>
    );
}