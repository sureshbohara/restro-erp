import React, { useState, useMemo } from 'react';
import { Head, router, Link } from '@inertiajs/react';
import { 
    Search, FileText, Eye, XCircle, Filter, ArrowLeftRight 
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import TransferModal from './TransferModal'; 

export default function OrdersIndex({ orders = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    

    const [isTransferOpen, setIsTransferOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);

    const orderList = useMemo(() => orders?.data ?? [], [orders]);

    const applySearch = () => {
        router.get(route('order.orders.index'), { 
            search: search.trim(), 
            status: statusFilter 
        }, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const applyStatus = (newStatus) => {
        router.get(route('order.orders.index'), { 
            search: search.trim(), 
            status: newStatus 
        }, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    const formatDate = (dateString) => {
        if (!dateString) return '—';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-GB', { 
            day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' 
        });
    };

    const getStatusBadge = (status) => {
        const styles = {
            draft: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300',
            hold: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
            confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            'in_kitchen': 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            ready: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400',
            served: 'bg-cyan-100 text-cyan-700 dark:bg-cyan-900/30 dark:text-cyan-400',
            billed: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
            paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
            cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        };
        
        const labels = {
            draft: 'Draft', hold: 'On Hold', confirmed: 'Confirmed',
            in_kitchen: 'In Kitchen', ready: 'Ready', served: 'Served',
            billed: 'Billed', paid: 'Paid', cancelled: 'Cancelled'
        };

        return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || styles.draft}`}>
                {labels[status] || status}
            </span>
        );
    };

    const getPaymentBadge = (status) => {
        const styles = {
            unpaid: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
            partial: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
            paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
        };
        return (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${styles[status] || styles.unpaid}`}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
            </span>
        );
    };


    const handleTransferClick = (order) => {
        setSelectedOrder(order);
        setIsTransferOpen(true);
    };

   
    const availableOrders = useMemo(() => {
        if (!selectedOrder) return [];
        return orderList.filter(o => 
            o.id !== selectedOrder.id && 
            o.status !== 'paid' && 
            o.status !== 'cancelled'
        );
    }, [orderList, selectedOrder]);

    return (
        <AppLayout>
            <Head title="All Orders" />
            <div className="space-y-3">
                
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Order Management" 
                        subTitle="All Orders" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Orders', href: route('order.orders.index') },
                        ]} 
                    />
                    <Link href={route('order.orders.create')}>
                        <Button variant="primary" size="md">
                            <FileText className="w-4 h-4 mr-1.5" /> New Order (POS)
                        </Button>
                    </Link>
                </div>

            
                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="Search by Order No... (Press Enter)" 
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applySearch()}
                                className="inputClass pl-10" 
                            />
                        </div>

                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select 
                                value={statusFilter}
                                onChange={(e) => {
                                    const newValue = e.target.value;
                                    setStatusFilter(newValue);
                                    applyStatus(newValue); 
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="draft">Draft</option>
                                <option value="hold">On Hold</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="in_kitchen">In Kitchen</option>
                                <option value="ready">Ready</option>
                                <option value="served">Served</option>    
                                <option value="billed">Billed</option>    
                                <option value="paid">Paid</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                
                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1000px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Order No</th>
                                    <th className="table-th">Date & Time</th>
                                    <th className="table-th">Customer / Table</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th text-right">Total Amount</th>
                                    <th className="table-th">Order Status</th>
                                    <th className="table-th">Payment</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {orderList.length === 0 ? (
                                    <tr>
                                        <td colSpan="8" className="table-td text-center py-12">
                                            <FileText className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">No orders found</p>
                                            <p className="text-xs text-gray-500 mt-1">Try adjusting your search or filters</p>
                                        </td>
                                    </tr>
                                ) : (
                                    orderList.map(order => (
                                        <tr key={order.id} className="table-row-hover">
                                            <td className="table-td">
                                                <span className="font-mono font-semibold text-gray-900 dark:text-white">
                                                    {order.order_no}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                {formatDate(order.created_at)}
                                            </td>
                                            <td className="table-td text-sm">
                                                {order.table ? (
                                                    <span className="inline-flex items-center gap-1 text-gray-900 dark:text-white">
                                                        🪑 {order.table.name || `Table ${order.table_id}`}
                                                    </span>
                                                ) : order.customer ? (
                                                    <span className="text-gray-900 dark:text-white">{order.customer.name}</span>
                                                ) : (
                                                    <span className="text-gray-500 italic">Walk-in</span>
                                                )}
                                            </td>
                                            <td className="table-td">
                                                <span className="capitalize text-sm text-gray-700 dark:text-gray-300">
                                                    {order.order_type.replace('_', ' ')}
                                                </span>
                                            </td>
                                            <td className="table-td text-right font-mono font-semibold text-gray-900 dark:text-white">
                                                Rs. {Number(order.total_amount).toLocaleString()}
                                            </td>
                                            <td className="table-td">
                                                {getStatusBadge(order.status)}
                                            </td>
                                            <td className="table-td">
                                                {getPaymentBadge(order.payment_status)}
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Link href={route('order.orders.show', order.id)}>
                                                        <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20" title="View Details">
                                                            <Eye className="w-4 h-4" />
                                                        </Button>
                                                    </Link>
                                                    
                                                    {/* ⭐ 4. ADD TRANSFER/SPLIT BUTTON */}
                                                    {order.status !== 'cancelled' && order.status !== 'paid' && (
                                                        <Button 
                                                            variant="outline" 
                                                            size="sm" 
                                                            onClick={() => handleTransferClick(order)}
                                                            className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                                            title="Transfer / Split / Merge"
                                                        >
                                                            <ArrowLeftRight className="w-4 h-4" />
                                                        </Button>
                                                    )}

                                                    {order.status !== 'cancelled' && order.status !== 'paid' && (
                                                        <button 
                                                            onClick={() => {
                                                                if (window.confirm('Are you sure you want to cancel this order?')) {
                                                                    const reason = prompt('Enter cancellation reason:');
                                                                    if (reason) {
                                                                        router.post(route('order.orders.cancel', order.id), { cancellation_reason: reason }, { preserveScroll: true });
                                                                    }
                                                                }
                                                            }}
                                                            className="p-2 text-red-600 border border-red-200 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                                            title="Cancel Order"
                                                        >
                                                            <XCircle className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

              
                    {orders?.links && orders.links.length > 3 && (
                        <div className="flex items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                            <div className="text-sm text-gray-600 dark:text-gray-400">
                                Showing <span className="font-medium">{orders.from || 0}</span> to <span className="font-medium">{orders.to || 0}</span> of <span className="font-medium">{orders.total}</span> results
                            </div>
                            <div className="flex gap-1">
                                {orders.links.map((link, index) => (
                                    link.url ? (
                                        <Link
                                            key={index}
                                            href={link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                                                link.active 
                                                    ? 'bg-emerald-600 text-white border-emerald-600' 
                                                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600'
                                            }`}
                                        />
                                    ) : (
                                        <span 
                                            key={index}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className="px-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-slate-700 text-gray-400 cursor-not-allowed"
                                        />
                                    )
                                ))}
                            </div>
                        </div>
                    )}
                </div>

           
                <TransferModal 
                    isOpen={isTransferOpen}
                    onClose={() => {
                        setIsTransferOpen(false);
                        setSelectedOrder(null);
                    }}
                    currentOrder={selectedOrder}
                    availableOrders={availableOrders}
                />
            </div>
        </AppLayout>
    );
}