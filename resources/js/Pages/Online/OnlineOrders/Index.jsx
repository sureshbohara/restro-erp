import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Globe, Filter } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Pagination from '@/Components/Shared/Pagination';
import OnlineOrdersTable from './OnlineOrdersTable';
import OrderActionModal from './OrderActionModal';

export default function OnlineOrdersIndex({ orders = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [actionType, setActionType] = useState('accept');

    const orderList = useMemo(() => orders?.data ?? [], [orders]);

    const openAction = (order, type = 'accept') => {
        setSelectedOrder(order);
        setActionType(type);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedOrder(null);
    };

    const applyFilters = () => {
        router.get(
            route('online.online-orders.index'),
            { search: search.trim(), status: statusFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Online Orders" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Online"
                        subTitle="Orders"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Online Orders', href: route('online.online-orders.index') },
                        ]}
                    />
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by customer or external ID..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    applyFilters();
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="new">New</option>
                                <option value="accepted">Accepted</option>
                                <option value="preparing">Preparing</option>
                                <option value="dispatched">Dispatched</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <OnlineOrdersTable orders={orderList} onAction={openAction} />
                    <Pagination
                        links={orders.links}
                        from={orders.from}
                        to={orders.to}
                        total={orders.total}
                    />
                </div>

                <OrderActionModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    order={selectedOrder}
                    actionType={actionType}
                />
            </div>
        </AppLayout>
    );
}