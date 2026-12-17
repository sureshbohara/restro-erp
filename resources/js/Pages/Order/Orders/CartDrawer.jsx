import React from 'react';
import { Minus, Plus, X, Receipt, ShoppingCart, User, Utensils, MapPin, Phone, Truck, Clock, Calendar } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const ORDER_TYPES = [
    { key: 'dine_in', label: 'Dine In', icon: Utensils },
    { key: 'takeaway', label: 'Takeaway', icon: ShoppingCart },
    { key: 'delivery', label: 'Delivery', icon: Truck },
    { key: 'scheduled', label: 'Scheduled', icon: Clock }, // ⭐ NEW
];

export default function CartDrawer({
    isOpen,
    onClose,
    cart,
    totals,
    orderType,
    setOrderType,
    waiterId,
    setWaiterId,
    waiters,
    guestCount,
    setGuests,
    tableId,
    setTableId,
    availableTables,
    updateQuantity,
    setExactQuantity,
    removeFromCart,
    clearCart,
    onCheckout,
  
    deliveryZoneId,
    setDeliveryZoneId,
    deliveryZones = [],
    receiverName,
    setReceiverName,
    receiverPhone,
    setReceiverPhone,
    deliveryAddress,
    setDeliveryAddress,
  
    scheduledAt,
    setScheduledAt,
}) {
    if (!isOpen) return null;

    return (
        <>
            <div 
                className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-opacity"
                onClick={onClose}
            />
            
            <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-slate-800 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col border-l border-gray-200 dark:border-slate-700">
    
                <div className="p-4 border-b border-gray-200 dark:border-slate-700 flex items-center justify-between bg-gray-50/50 dark:bg-slate-800/50">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                        <Receipt className="w-5 h-5 text-emerald-600" />
                        Current Order
                    </h3>
                    <button 
                        onClick={onClose}
                        className="p-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto custom-scrollbar">
             
                    <div className="p-4 border-b border-gray-200 dark:border-slate-700 space-y-3">
             
                      
                        <div className="grid grid-cols-4 gap-1.5 bg-gray-200 dark:bg-slate-700 p-1 rounded-xl">
                            {ORDER_TYPES.map((t) => {
                                const Icon = t.icon;
                                return (
                                    <button
                                        key={t.key}
                                        onClick={() => setOrderType(t.key)}
                                        className={`py-2 text-[10px] font-bold rounded-lg transition-all flex flex-col items-center justify-center gap-0.5 ${
                                            orderType === t.key
                                                ? 'bg-white dark:bg-slate-800 text-emerald-600 shadow-sm'
                                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                        }`}
                                    >
                                        <Icon className="w-3.5 h-3.5" />
                                        {t.label}
                                    </button>
                                );
                            })}
                        </div>

                 
                        <div className="flex gap-2">
                            <div className="flex-1 relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                <select
                                    value={waiterId ?? ''}
                                    onChange={(e) => setWaiterId(e.target.value ? Number(e.target.value) : null)}
                                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="">— Select Waiter —</option>
                                    {waiters.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
                                </select>
                            </div>
                            {orderType === 'dine_in' && (
                                <div className="relative">
                                    <Utensils className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="number"
                                        min="1"
                                        value={guestCount}
                                        onChange={(e) => setGuests(Math.max(1, Number(e.target.value)))}
                                        className="w-20 pl-9 pr-2 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                            )}
                        </div>

                    
                        {orderType === 'dine_in' && (
                            <div className="relative">
                                <ShoppingCart className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                <select
                                    value={tableId ?? ''}
                                    onChange={(e) => setTableId(e.target.value ? Number(e.target.value) : null)}
                                    className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                >
                                    <option value="">— Select Table —</option>
                                    {availableTables.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.name} ({t.capacity} seats)
                                        </option>
                                    ))}
                                </select>
                            </div>
                        )}

              
                        {orderType === 'delivery' && (
                            <div className="space-y-2 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                                <p className="text-xs font-medium text-blue-700 dark:text-blue-300 flex items-center gap-1">
                                    <Truck className="w-3.5 h-3.5" /> Delivery Information
                                </p>
                                
                                <div className="relative">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <select
                                        value={deliveryZoneId ?? ''}
                                        onChange={(e) => setDeliveryZoneId(e.target.value ? Number(e.target.value) : null)}
                                        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                    >
                                        <option value="">— Select Delivery Zone —</option>
                                        {deliveryZones.map((z) => (
                                            <option key={z.id} value={z.id}>
                                                {z.name} (Rs. {z.delivery_charge})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="relative">
                                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="text"
                                        placeholder="Receiver Name *"
                                        value={receiverName}
                                        onChange={(e) => setReceiverName(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>

                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="tel"
                                        placeholder="Receiver Phone *"
                                        value={receiverPhone}
                                        onChange={(e) => setReceiverPhone(e.target.value)}
                                        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>

                                <div className="relative">
                                    <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <textarea
                                        placeholder="Delivery Address *"
                                        value={deliveryAddress}
                                        onChange={(e) => setDeliveryAddress(e.target.value)}
                                        rows={2}
                                        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500 resize-none"
                                    />
                                </div>
                            </div>
                        )}

              
                        {orderType === 'scheduled' && (
                            <div className="space-y-2 p-3 bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg">
                                <p className="text-xs font-medium text-purple-700 dark:text-purple-300 flex items-center gap-1">
                                    <Clock className="w-3.5 h-3.5" /> Schedule Delivery/Pickup Time
                                </p>
                                
                                <div className="relative">
                                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                                    <input
                                        type="datetime-local"
                                        value={scheduledAt}
                                        onChange={(e) => setScheduledAt(e.target.value)}
                                        min={new Date().toISOString().slice(0, 16)}
                                        className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-700 focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>
                                <p className="text-[10px] text-purple-600 dark:text-purple-400">
                                    ⚠️ Order will be sent to kitchen at the scheduled time.
                                </p>
                            </div>
                        )}
                    </div>

        
                    <div className="p-4 space-y-3">
                        {cart.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
                                <ShoppingCart className="w-12 h-12 mb-2 opacity-20" />
                                <p className="text-sm font-medium">Cart is empty</p>
                            </div>
                        ) : (
                            cart.map((item) => (
                                <div key={item.menu_item_id} className="p-3 bg-gray-50 dark:bg-slate-700/50 rounded-xl border border-gray-200 dark:border-slate-600">
                                    <div className="flex items-start justify-between gap-2 mb-2">
                                        <div className="flex-1 min-w-0">
                                            <p className="font-semibold text-sm text-gray-900 dark:text-white truncate">{item.name}</p>
                                            <p className="text-[11px] text-gray-500 dark:text-gray-400 font-mono">Rs. {Number(item.unit_price).toLocaleString()} each</p>
                                        </div>
                                        <button onClick={() => removeFromCart(item.menu_item_id)} className="text-gray-400 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 rounded-lg border border-gray-200 dark:border-slate-600 shadow-sm">
                                            <button onClick={() => updateQuantity(item.menu_item_id, -1)} className="w-8 h-8 flex items-center justify-center hover:bg-gray-100 dark:hover:bg-slate-700 rounded-l-lg text-gray-600 dark:text-gray-300 transition-colors">
                                                <Minus className="w-3.5 h-3.5" />
                                            </button>
                                            <input
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(e) => setExactQuantity(item.menu_item_id, Math.max(1, Number(e.target.value) || 1))}
                                                className="w-10 text-center text-sm font-bold border-0 bg-transparent focus:ring-0 p-0 text-gray-900 dark:text-white"
                                            />
                                            <button onClick={() => updateQuantity(item.menu_item_id, 1)} className="w-8 h-8 flex items-center justify-center hover:bg-emerald-50 dark:hover:bg-emerald-900/20 text-emerald-600 rounded-r-lg transition-colors">
                                                <Plus className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                        <span className="text-sm font-bold text-gray-900 dark:text-white font-mono">
                                            Rs. {Number(item.unit_price * item.quantity).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>

        
                <div className="p-4 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/80 space-y-2">
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Subtotal</span>
                        <span className="font-mono font-medium">Rs. {totals.subTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>Service Charge ({totals.scRate}%)</span>
                        <span className="font-mono font-medium">Rs. {totals.serviceCharge.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>VAT ({totals.vatRate}%)</span>
                        <span className="font-mono font-medium">Rs. {totals.vatAmount.toLocaleString()}</span>
                    </div>
                    {orderType === 'delivery' && deliveryZones.find(z => z.id == deliveryZoneId) && (
                        <div className="flex justify-between text-sm text-blue-600 dark:text-blue-400 font-medium">
                            <span>Delivery Charge</span>
                            <span className="font-mono">Rs. {Number(deliveryZones.find(z => z.id == deliveryZoneId).delivery_charge).toLocaleString()}</span>
                        </div>
                    )}
                    <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-3 border-t border-gray-300 dark:border-slate-600 mt-2">
                        <span>Total Amount</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-mono">
                            Rs. {(totals.totalAmount + (orderType === 'delivery' && deliveryZones.find(z => z.id == deliveryZoneId) ? Number(deliveryZones.find(z => z.id == deliveryZoneId).delivery_charge) : 0)).toLocaleString()}
                        </span>
                    </div>

                    <div className="flex gap-2 pt-2">
                        <Button
                            variant="secondary"
                            className="flex-1 py-3"
                            onClick={clearCart}
                            disabled={cart.length === 0}
                        >
                            Clear
                        </Button>
                        <Button
                            variant="primary"
                            className="flex-[2] py-3 text-base font-bold shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all"
                            disabled={cart.length === 0}
                            onClick={() => {
                                onClose();
                                onCheckout();
                            }}
                        >
                            Checkout (F9)
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}