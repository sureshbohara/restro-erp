import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, ArrowLeftRight, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import TransfersTable from './TransfersTable';
import StockTransferModal from './StockTransferModal';

export default function StockTransfersIndex({ transfers = {}, filters = {}, stores = [], items = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTransfer, setEditingTransfer] = useState(null);

    const transferList = useMemo(() => transfers?.data ?? [], [transfers]);

    const applyFilters = () => {
        router.get(route('inventory.stock-transfers.index'), {
            search: search.trim(),
            status: statusFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const openCreate = () => {
        setEditingTransfer(null);
        setIsModalOpen(true);
    };

    const openEdit = (transfer) => {
        setEditingTransfer(transfer);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTransfer(null);
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Stock Transfers', href: route('inventory.stock-transfers.index') },
    ];

    return (
        <AppLayout>
            <Head title="Stock Transfers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Inventory" subTitle="Stock Transfers" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Create Transfer
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by transfer number..."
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
                                <option value="in_transit">In Transit</option>
                                <option value="received">Received</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <TransfersTable transfers={transferList} onEdit={openEdit} />
                    <Pagination
                        links={transfers.links}
                        from={transfers.from}
                        to={transfers.to}
                        total={transfers.total}
                    />
                </div>

                <StockTransferModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    transfer={editingTransfer}
                    stores={stores}
                    items={items}
                />
            </div>
        </AppLayout>
    );
}