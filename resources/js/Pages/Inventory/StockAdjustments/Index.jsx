import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, FileCheck, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import AdjustmentsTable from './AdjustmentsTable';
import StockAdjustmentModal from './StockAdjustmentModal';

export default function StockAdjustmentsIndex({ adjustments = {}, filters = {}, stores = [], items = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const adjustmentList = useMemo(() => adjustments?.data ?? [], [adjustments]);

    const applyFilters = () => {
        router.get(route('inventory.stock-adjustments.index'), {
            search: search.trim(),
            status: statusFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const openCreate = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Stock Adjustments', href: route('inventory.stock-adjustments.index') },
    ];

    return (
        <AppLayout>
            <Head title="Stock Adjustments" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Inventory" subTitle="Stock Adjustments" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Create Adjustment
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by adjustment number..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={statusFilter}
                                onChange={(e) => { setStatusFilter(e.target.value); applyFilters(); }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="draft">Draft</option>
                                <option value="approved">Approved</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <AdjustmentsTable adjustments={adjustmentList} />
                    <Pagination
                        links={adjustments.links}
                        from={adjustments.from}
                        to={adjustments.to}
                        total={adjustments.total}
                    />
                </div>

                <StockAdjustmentModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    stores={stores}
                    items={items}
                />
            </div>
        </AppLayout>
    );
}