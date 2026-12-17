
import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Plus } from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';

import CustomersTable from './CustomersTable';
import CustomerModal from './CustomerModal';

export default function CustomersIndex({
    customers = {},
    filters = {},
    tiers = [],
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [tierFilter, setTierFilter] = useState(
        filters.membership_tier_id || ''
    );

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCustomer, setEditingCustomer] = useState(null);

    const customerList = useMemo(
        () => customers?.data ?? [],
        [customers]
    );

    const openCreate = () => {
        setEditingCustomer(null);
        setIsModalOpen(true);
    };

    const openEdit = (customer) => {
        setEditingCustomer(customer);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCustomer(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this customer?')) {
            router.delete(route('crm.customers.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(
            route('crm.customers.status', id),
            { is_active: !currentStatus },
            { preserveScroll: true }
        );
    };

    const applyFilters = (updatedTier = tierFilter) => {
        router.get(
            route('crm.customers.index'),
            {
                search: search.trim(),
                membership_tier_id: updatedTier,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout>
            <Head title="Customers" />

            <div className="space-y-3">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="CRM"
                        subTitle="Customers"
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard.index'),
                            },
                            {
                                label: 'Customers',
                                href: route('crm.customers.index'),
                            },
                        ]}
                    />

                    <Button
                        variant="primary"
                        size="md"
                        onClick={openCreate}
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Add Customer
                    </Button>
                </div>

                {/* Search and Filters */}
                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                            <input
                                type="text"
                                placeholder="Search by name, phone, or email..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) =>
                                    e.key === 'Enter' && applyFilters()
                                }
                                className="inputClass pl-10"
                            />
                        </div>

                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />

                            <select
                                value={tierFilter}
                                onChange={(e) => {
                                    const value = e.target.value;
                                    setTierFilter(value);
                                    applyFilters(value);
                                }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Tiers</option>

                                {tiers.map((tier) => (
                                    <option key={tier.id} value={tier.id}>
                                        {tier.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

           
                <div className="card overflow-hidden">
                    <CustomersTable
                        customers={customerList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatus={handleStatus}
                    />

                    <Pagination
                        links={customers.links}
                        from={customers.from}
                        to={customers.to}
                        total={customers.total}
                    />
                </div>

             
                <CustomerModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    customer={editingCustomer}
                    tiers={tiers}
                />
            </div>
        </AppLayout>
    );
}
