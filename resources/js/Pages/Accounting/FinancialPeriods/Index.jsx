import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Plus, Calendar } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import FinancialPeriodsTable from './FinancialPeriodsTable';
import FinancialPeriodModal from './FinancialPeriodModal';

export default function FinancialPeriodsIndex({ periods = {}, filters = {}, branches = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [branchFilter, setBranchFilter] = useState(filters.branch_id || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPeriod, setEditingPeriod] = useState(null);

    const periodList = useMemo(() => periods?.data ?? [], [periods]);

    const openCreate = () => {
        setEditingPeriod(null);
        setIsModalOpen(true);
    };

    const openEdit = (period) => {
        setEditingPeriod(period);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingPeriod(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this financial period?')) {
            router.delete(route('accounting.financial-periods.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleClose = (id) => {
        if (window.confirm('Close this financial period? No new entries will be allowed.')) {
            router.post(route('accounting.financial-periods.close', id), {
                preserveScroll: true,
            });
        }
    };

    const handleReopen = (id) => {
        if (window.confirm('Reopen this financial period?')) {
            router.post(route('accounting.financial-periods.reopen', id), {
                preserveScroll: true,
            });
        }
    };

    const applyFilters = () => {
        router.get(
            route('accounting.financial-periods.index'),
            { 
                search: search.trim(), 
                branch_id: branchFilter,
                status: statusFilter
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setBranchFilter('');
        setStatusFilter('');
        router.get(route('accounting.financial-periods.index'), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Financial Periods" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Financial Periods"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Financial Periods', href: route('accounting.financial-periods.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Period
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative w-full md:w-1/3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search periods..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10 w-full"
                            />
                        </div>

                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Branches</option>
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>
                                    {b.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Statuses</option>
                            <option value="open">Open</option>
                            <option value="closed">Closed</option>
                        </select>

                        <div className="flex gap-2">
                            <Button variant="primary" size="md" onClick={applyFilters}>
                                <Filter className="w-4 h-4 mr-1.5" /> Filter
                            </Button>
                            {(search || branchFilter || statusFilter) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <FinancialPeriodsTable
                        periods={periodList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onClose={handleClose}
                        onReopen={handleReopen}
                    />
                    <Pagination
                        links={periods.links}
                        from={periods.from}
                        to={periods.to}
                        total={periods.total}
                    />
                </div>

                <FinancialPeriodModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    period={editingPeriod}
                    branches={branches}
                />
            </div>
        </AppLayout>
    );
}