import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Store, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import SuppliersTable from './SuppliersTable';
import SupplierFormModal from './SupplierFormModal';

export default function SuppliersIndex({ suppliers = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status ?? '');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingSupplier, setEditingSupplier] = useState(null);

    const list = useMemo(() => suppliers?.data ?? [], [suppliers]);

    // Client-side filtering
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();

        return list.filter((s) => {
            const matchesSearch =
                !term ||
                s.name?.toLowerCase().includes(term) ||
                s.code?.toLowerCase().includes(term) ||
                s.contact_person?.toLowerCase().includes(term) ||
                s.phone?.includes(term);

            const matchesStatus =
                statusFilter === '' ||
                String(Number(s.status)) === String(statusFilter);

            return matchesSearch && matchesStatus;
        });
    }, [list, search, statusFilter]);

    const openCreate = () => {
        setEditingSupplier(null);
        setIsModalOpen(true);
    };

    const openEdit = (supplier) => {
        setEditingSupplier(supplier);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingSupplier(null);
    };

    const handleDelete = (supplier) => {
        if (
            window.confirm(
                `Are you sure you want to delete "${supplier.name}"? This action cannot be undone.`
            )
        ) {
            router.delete(route('purchase.suppliers.destroy', supplier.id), {
                preserveScroll: true,
            });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(
            route('purchase.suppliers.status', id),
            { status: !currentStatus },
            { preserveScroll: true }
        );
    };

    const applyFilters = () => {
        router.get(
            route('purchase.suppliers.index'),
            { search: search.trim(), status: statusFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Purchase & Suppliers', href: '#' },
        { label: 'Suppliers', href: route('purchase.suppliers.index') },
    ];

    return (
        <AppLayout>
            <Head title="Suppliers" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Purchase & Suppliers"
                        subTitle="Suppliers"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Supplier
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, code, contact..."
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
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    router.get(
                                        route('purchase.suppliers.index'),
                                        { search: search.trim(), status: e.target.value },
                                        { preserveState: true, preserveScroll: true }
                                    );
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Statuses</option>
                                <option value="1">Active</option>
                                <option value="0">Inactive</option>
                            </select>
                        </div>
                    </div>
                </div>

                <SuppliersTable
                    suppliers={filtered}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onStatus={handleStatus}
                />

                <SupplierFormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    supplier={editingSupplier}
                />
            </div>
        </AppLayout>
    );
}