import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Truck, Filter } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Pagination from '@/Components/Shared/Pagination';
import DeliveriesTable from './DeliveriesTable';
import AssignModal from './AssignModal';

export default function DeliveriesIndex({ deliveries = {}, filters = {}, riders = [], zones = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedDelivery, setSelectedDelivery] = useState(null);

    const deliveryList = useMemo(() => deliveries?.data ?? [], [deliveries]);

    const openAssign = (delivery) => {
        setSelectedDelivery(delivery);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setSelectedDelivery(null);
    };

    const applyFilters = () => {
        router.get(
            route('delivery.deliveries.index'),
            { search: search.trim(), status: statusFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Active Deliveries" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Delivery"
                        subTitle="Active Deliveries"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Deliveries', href: route('delivery.deliveries.index') },
                        ]}
                    />
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by order or receiver..."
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
                                <option value="pending">Pending</option>
                                <option value="assigned">Assigned</option>
                                <option value="on_way">On Way</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <DeliveriesTable deliveries={deliveryList} onAssign={openAssign} />
                    <Pagination
                        links={deliveries.links}
                        from={deliveries.from}
                        to={deliveries.to}
                        total={deliveries.total}
                    />
                </div>

                <AssignModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    delivery={selectedDelivery}
                    riders={riders}
                />
            </div>
        </AppLayout>
    );
}