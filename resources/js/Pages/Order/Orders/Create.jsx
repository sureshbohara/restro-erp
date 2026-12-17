import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, ShoppingCart, ChevronRight } from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import CartDrawer from './CartDrawer'; 
import CheckoutModal from './CheckoutModal';

export default function POSCreate({
    menuItems = [],
    taxRates = {},
    paymentMethods = [],
    branchId = 1,
    waiters = [],
    tables = [],
    deliveryZones = [],
}) {
    const [cart, setCart] = useState([]);
    const [activeCategory, setCategory] = useState('all');
    const [searchQuery, setSearch] = useState('');
    const [isCheckoutOpen, setCheckout] = useState(false);
    const [isCartOpen, setIsCartOpen] = useState(false);

    const [orderType, setOrderType] = useState('dine_in');
    const [waiterId, setWaiterId] = useState(waiters[0]?.id ?? null);
    const [tableId, setTableId] = useState(null);
    const [guestCount, setGuests] = useState(1);

    // Delivery fields
    const [deliveryZoneId, setDeliveryZoneId] = useState(null);
    const [receiverName, setReceiverName] = useState('');
    const [receiverPhone, setReceiverPhone] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');


    const [scheduledAt, setScheduledAt] = useState('');

    const searchRef = useRef(null);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === 'F2') { e.preventDefault(); searchRef.current?.focus(); }
            if (e.key === 'F9' && cart.length > 0) { e.preventDefault(); setCheckout(true); }
            if (e.key === 'Escape' && isCartOpen) { e.preventDefault(); setIsCartOpen(false); }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [cart.length, isCartOpen]);

    const categories = useMemo(() => {
        const cats = new Set(menuItems.map((i) => i.category?.name || 'Uncategorized'));
        return ['all', ...cats];
    }, [menuItems]);

    const filteredItems = useMemo(() => menuItems.filter((item) => {
        const matchesCategory = activeCategory === 'all' || item.category?.name === activeCategory;
        const q = searchQuery.toLowerCase();
        const matchesSearch = item.name.toLowerCase().includes(q) || item.sku?.toLowerCase().includes(q);
        return matchesCategory && matchesSearch;
    }), [menuItems, activeCategory, searchQuery]);

    const availableTables = useMemo(() => tables.filter((t) => t.status === 'available'), [tables]);

    const addToCart = useCallback((item) => {
        setCart((prev) => {
            const existing = prev.find((c) => c.menu_item_id === item.id && c.variant_id === null);
            if (existing) {
                return prev.map((c) => c.menu_item_id === item.id && c.variant_id === null ? { ...c, quantity: c.quantity + 1 } : c);
            }
            if (prev.length === 0) setIsCartOpen(true);
            return [...prev, { menu_item_id: item.id, variant_id: null, name: item.name, unit_price: item.price, quantity: 1, modifiers: [], notes: '', discount: 0 }];
        });
    }, []);

    const updateQuantity = useCallback((menuItemId, delta) => {
        setCart((prev) => prev.map((item) => item.menu_item_id === menuItemId ? { ...item, quantity: item.quantity + delta } : item).filter((item) => item.quantity > 0));
    }, []);

    const setExactQuantity = useCallback((menuItemId, qty) => {
        setCart((prev) => prev.map((item) => item.menu_item_id === menuItemId ? { ...item, quantity: qty } : item).filter((item) => item.quantity > 0));
    }, []);

    const removeFromCart = useCallback((menuItemId) => {
        setCart((prev) => prev.filter((item) => item.menu_item_id !== menuItemId));
    }, []);

    const clearCart = useCallback(() => {
        setCart([]);
        setIsCartOpen(false);
        setDeliveryZoneId(null);
        setReceiverName('');
        setReceiverPhone('');
        setDeliveryAddress('');
        setScheduledAt(''); 
    }, []);

    const totals = useMemo(() => {
        const subTotal = cart.reduce((sum, item) => sum + item.unit_price * item.quantity - (item.discount || 0), 0);
        const scRate = Number(taxRates?.service_charge ?? 10);
        const vatRate = Number(taxRates?.vat ?? 13);
        const serviceCharge = Number((subTotal * (scRate / 100)).toFixed(2));
        const vatAmount = Number(((subTotal + serviceCharge) * (vatRate / 100)).toFixed(2));
        
        const selectedZone = deliveryZones.find(z => z.id == deliveryZoneId);
        const deliveryCharge = orderType === 'delivery' && selectedZone ? Number(selectedZone.delivery_charge) : 0;
        
        const totalAmount = Number((subTotal + serviceCharge + vatAmount + deliveryCharge).toFixed(2));
        
        return { subTotal, serviceCharge, vatAmount, totalAmount, scRate, vatRate, deliveryCharge };
    }, [cart, taxRates, orderType, deliveryZoneId, deliveryZones]);

    const handleCheckout = (paymentData) => {
        // Validation for delivery orders
        if (orderType === 'delivery') {
            if (!receiverName.trim() || !receiverPhone.trim() || !deliveryAddress.trim()) {
                alert('Please fill in all delivery information (Receiver Name, Phone, and Address).');
                setIsCartOpen(true);
                return;
            }
        }

   
        if (orderType === 'scheduled') {
            if (!scheduledAt) {
                alert('Please select a scheduled date and time.');
                setIsCartOpen(true);
                return;
            }
            const selectedTime = new Date(scheduledAt);
            if (selectedTime <= new Date()) {
                alert('Scheduled time must be in the future.');
                setIsCartOpen(true);
                return;
            }
        }

        const payload = {
            branch_id: branchId,
            order_type: orderType,
            guest_count: guestCount,
            waiter_id: waiterId,
            table_id: orderType === 'dine_in' ? tableId : null,
            items: cart.map((item) => ({ 
                menu_item_id: item.menu_item_id, 
                variant_id: item.variant_id, 
                quantity: item.quantity, 
                unit_price: item.unit_price, 
                modifiers: item.modifiers, 
                notes: item.notes, 
                discount: item.discount 
            })),
            discount_amount: 0,
            service_charge: totals.serviceCharge,
            vat_amount: totals.vatAmount,
            paid_amount: paymentData.amountPaid,
            payment_method: paymentData.paymentMethodCode,
            payment_reference: paymentData.reference || null,
            
        
            ...(orderType === 'delivery' && {
                delivery_zone_id: deliveryZoneId || null,
                receiver_name: receiverName.trim(),
                receiver_phone: receiverPhone.trim(),
                delivery_address: deliveryAddress.trim(),
            }),

       
            ...(orderType === 'scheduled' && {
                scheduled_at: scheduledAt,
            }),
        };

        router.post(route('order.orders.store'), payload, {
            preserveScroll: true,
            onSuccess: () => { 
                setCart([]); 
                setCheckout(false); 
                setIsCartOpen(false);
                setTableId(null);
                setDeliveryZoneId(null);
                setReceiverName('');
                setReceiverPhone('');
                setDeliveryAddress('');
                setScheduledAt(''); 
            },
        });
    };

    const cartItemCount = cart.reduce((s, i) => s + i.quantity, 0);

    return (
        <AppLayout>
            <Head title="New Order (POS)" />
            <div className="h-[calc(100vh-4rem)] flex flex-col bg-gray-50 dark:bg-slate-900 relative overflow-hidden">
                
                <div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden m-4 mb-0">
         
                    <div className="p-3 border-b border-gray-200 dark:border-slate-700 flex flex-col md:flex-row gap-3 items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                                <ShoppingCart className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">New Order</h2>
                        </div>
                        <div className="relative flex-1 md:max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                ref={searchRef}
                                type="text"
                                placeholder="Search item or SKU (F2)..."
                                value={searchQuery}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 text-sm rounded-xl border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-all"
                            />
                        </div>
                    </div>

                    <div className="px-3 py-2 border-b border-gray-200 dark:border-slate-700 overflow-x-auto scrollbar-hide bg-gray-50/50 dark:bg-slate-800/50">
                        <div className="flex gap-2 min-w-max">
                            {categories.map((cat) => (
                                <button
                                    key={cat}
                                    onClick={() => setCategory(cat)}
                                    className={`px-4 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all duration-200 ${
                                        activeCategory === cat
                                            ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                                            : 'bg-white dark:bg-slate-700 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-600 hover:bg-gray-100 dark:hover:bg-slate-600'
                                    }`}
                                >
                                    {cat === 'all' ? 'All Items' : cat}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-3 custom-scrollbar">
                        {filteredItems.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-64 text-gray-400">
                                <Search className="w-12 h-12 mb-2 opacity-20" />
                                <p className="text-sm font-medium">No items found</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 2xl:grid-cols-8 gap-2">
                                {filteredItems.map((item) => (
                                    <button
                                        key={item.id}
                                        onClick={() => addToCart(item)}
                                        className="group flex flex-col text-left bg-white dark:bg-slate-700 border border-gray-200 dark:border-slate-600 rounded-lg overflow-hidden hover:border-emerald-500 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200"
                                    >
                                        <div className="w-full aspect-square bg-gray-100 dark:bg-slate-600 relative overflow-hidden">
                                            {item.image_url ? (
                                                <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-3xl opacity-30">🍽️</div>
                                            )}
                                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[1px]">
                                                <span className="text-white font-bold text-lg">+</span>
                                            </div>
                                        </div>
                                        <div className="p-2 flex flex-col flex-1">
                                            <p className="font-semibold text-xs text-gray-900 dark:text-white line-clamp-2 leading-tight mb-1">
                                                {item.name}
                                            </p>
                                            <div className="mt-auto flex items-center justify-between">
                                                <span className="text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                                                    Rs. {Number(item.price).toLocaleString()}
                                                </span>
                                                {item.is_veg && <span className="text-xs" title="Vegetarian">🌱</span>}
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <button
                    onClick={() => setIsCartOpen(true)}
                    className="fixed bottom-6 right-6 z-40 bg-emerald-600 hover:bg-emerald-700 text-white rounded-full shadow-xl shadow-emerald-500/30 p-3 sm:p-4 flex items-center gap-3 transition-all hover:scale-105 active:scale-95"
                >
                    <div className="relative">
                        <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6" />
                        {cartItemCount > 0 && (
                            <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-emerald-600">
                                {cartItemCount}
                            </span>
                        )}
                    </div>
                    <div className="text-left pr-2 hidden sm:block">
                        <p className="text-[10px] font-medium opacity-90">Current Order</p>
                        <p className="text-base font-bold font-mono">Rs. {totals.totalAmount.toLocaleString()}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 opacity-70" />
                </button>

                <CartDrawer 
                    isOpen={isCartOpen}
                    onClose={() => setIsCartOpen(false)}
                    cart={cart}
                    totals={totals}
                    orderType={orderType}
                    setOrderType={setOrderType}
                    waiterId={waiterId}
                    setWaiterId={setWaiterId}
                    waiters={waiters}
                    guestCount={guestCount}
                    setGuests={setGuests}
                    tableId={tableId}
                    setTableId={setTableId}
                    availableTables={availableTables}
                    updateQuantity={updateQuantity}
                    setExactQuantity={setExactQuantity}
                    removeFromCart={removeFromCart}
                    clearCart={clearCart}
                    onCheckout={() => setCheckout(true)}
             
                    deliveryZoneId={deliveryZoneId}
                    setDeliveryZoneId={setDeliveryZoneId}
                    deliveryZones={deliveryZones}
                    receiverName={receiverName}
                    setReceiverName={setReceiverName}
                    receiverPhone={receiverPhone}
                    setReceiverPhone={setReceiverPhone}
                    deliveryAddress={deliveryAddress}
                    setDeliveryAddress={setDeliveryAddress}
          
                    scheduledAt={scheduledAt}
                    setScheduledAt={setScheduledAt}
                />
            </div>

            <CheckoutModal
                isOpen={isCheckoutOpen}
                onClose={() => setCheckout(false)}
                totalAmount={totals.totalAmount}
                paymentMethods={paymentMethods}
                onConfirm={handleCheckout}
            />
        </AppLayout>
    );
}