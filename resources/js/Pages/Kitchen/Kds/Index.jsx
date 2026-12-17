import React, { useState, useEffect, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { ChefHat, CheckCircle, Utensils, RefreshCw, Info, Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import KdsTicketCard from './KdsTicketCard';

export default function KitchenDisplay({ counters = [], selectedCounterId = null }) {
    const [activeCounterId, setActiveCounterId] = useState(selectedCounterId || counters[0]?.id || null);
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());
    const [search, setSearch] = useState('');

    const fetchKdsData = async () => {
        if (!activeCounterId) return;
        setIsLoading(true);
        try {
            const response = await fetch(route('kitchen.kds.data', { counter_id: activeCounterId }));
            const data = await response.json();
            setOrders(data.orders || []);
            setLastUpdated(new Date());
        } catch (error) {
            console.error('Failed to fetch KDS data:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchKdsData();
        const interval = setInterval(fetchKdsData, 5000);
        return () => clearInterval(interval);
    }, [activeCounterId]);


    const markItemReady = (itemId) => {
        router.post(route('kitchen.kds.items.mark-ready', itemId), {}, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => fetchKdsData(),
        });
    };

    const cancelKot = (kotId) => {
        if (window.confirm('Cancel this entire KOT?')) {
            router.post(route('kitchen.kitchen-orders.cancel', kotId), { reason: 'Cancelled from KDS' }, {
                preserveScroll: true,
                onSuccess: () => fetchKdsData(),
            });
        }
    };

    const markAllReady = (order) => {
        order.items.filter(i => i.status !== 'ready').forEach(i => markItemReady(i.id));
    };


    const startPreparing = (kotId) => {
        router.post(route('kitchen.kds.orders.start', kotId), {}, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => fetchKdsData(),
        });
    };

    const markServed = (kotId) => {
        router.post(route('kitchen.kds.orders.mark-served', kotId), {}, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => fetchKdsData(),
        });
    };


    const activeCounter = counters.find(c => c.id === activeCounterId);

    const filteredOrders = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return orders;
        return orders.filter(order =>
            order.kot_no?.toLowerCase().includes(term) ||
            order.order_no?.toLowerCase().includes(term) ||
            order.items?.some(item => item.name?.toLowerCase().includes(term))
        );
    }, [orders, search]);

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Kitchen', href: route('kitchen.kds.index') },
    ];

    return (
        <AppLayout>
            <Head title="Kitchen Display System" />
            <div className="space-y-3">

         
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Kitchen" subTitle="Live Display" breadcrumbItems={breadcrumbItems} />
                    <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        {isLoading && <RefreshCw className="w-4 h-4 animate-spin text-indigo-500" />}
                        <span>Synced: {lastUpdated.toLocaleTimeString()}</span>
                    </div>
                </div>

           
                <div className="card p-4">
                    <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                        {counters.map((counter) => (
                            <Button
                                key={counter.id}
                                variant={activeCounterId === counter.id ? 'primary' : 'outline'}
                                size="md"
                                onClick={() => setActiveCounterId(counter.id)}
                                className="whitespace-nowrap"
                            >
                                <Utensils className="w-4 h-4 mr-1.5" />
                                {counter.name}
                            </Button>
                        ))}
                    </div>
                </div>

     
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by KOT No, Order No, or item name..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

         
                <div className="flex items-start gap-3 p-4 bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg">
                    <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-indigo-800 dark:text-indigo-300">How to Use the KDS Screen</p>
                        <ul className="text-sm text-indigo-700 dark:text-indigo-400 mt-1 list-disc list-inside space-y-1">
                            <li><strong>Item Bumping:</strong> Tap the checkmark (✓) next to each item as it's prepared.</li>
                            <li><strong>SLA Timers:</strong> 🟢 On time, 🟡 Approaching limit, 🔴 Overdue — prioritize red!</li>
                            <li><strong>Bulk Actions:</strong> "Mark All Ready" clears the whole ticket at once.</li>
                        </ul>
                    </div>
                </div>


                {!activeCounterId ? (
                    <div className="card p-12 text-center">
                        <ChefHat className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                        <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
                            Select a preparation counter to view orders
                        </p>
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="card p-12 text-center">
                        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-emerald-500 opacity-50" />
                        <p className="text-lg font-medium text-gray-600 dark:text-gray-400">
                            {search ? 'No matching orders found' : `All Caught Up! No pending orders for ${activeCounter?.name}`}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                        {filteredOrders.map((order) => (
                            <KdsTicketCard
                                key={order.id}
                                order={order}
                                onBumpItem={markItemReady}
                                onCancel={cancelKot}
                                onMarkAllReady={markAllReady}
                                onStartPreparing={startPreparing} 
                                onMarkServed={markServed}         
                            />
                        ))}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}