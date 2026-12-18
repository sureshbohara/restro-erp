import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Plus, Wallet } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import ExpensesTable from './ExpensesTable';
import ExpenseModal from './ExpenseModal';

export default function ExpensesIndex({ expenses = {}, filters = {}, branches = [], dropdownData = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [branchFilter, setBranchFilter] = useState(filters.branch_id || '');
    
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState(null);

    const expenseList = useMemo(() => expenses?.data ?? [], [expenses]);

    const openCreate = () => {
        setEditingExpense(null);
        setIsModalOpen(true);
    };

    const openEdit = (expense) => {
        setEditingExpense(expense);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingExpense(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this expense?')) {
            router.delete(route('accounting.expenses.destroy', id), { preserveScroll: true });
        }
    };

    const handleApprove = (id) => {
        if (window.confirm('Approve this expense?')) {
            router.post(route('accounting.expenses.approve', id), { preserveScroll: true });
        }
    };

    const handleReject = (id) => {
        if (window.confirm('Reject this expense?')) {
            router.post(route('accounting.expenses.reject', id), { preserveScroll: true });
        }
    };

    const handleMarkPaid = (id) => {
        if (window.confirm('Mark as paid? This will automatically create a Journal Entry.')) {
            router.post(route('accounting.expenses.mark-paid', id), { preserveScroll: true });
        }
    };

    const applyFilters = () => {
        router.get(
            route('accounting.expenses.index'),
            { search: search.trim(), status: statusFilter, branch_id: branchFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('');
        setBranchFilter('');
        router.get(route('accounting.expenses.index'), {}, { preserveState: true, preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Expenses" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Expenses"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Expenses', href: route('accounting.expenses.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Expense
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative w-full md:w-1/3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search expense no or description..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10 w-full"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Statuses</option>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="paid">Paid</option>
                            <option value="rejected">Rejected</option>
                        </select>

                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Branches</option>
                            {branches.map((b) => (
                                <option key={b.value} value={b.value}>{b.label}</option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <Button variant="primary" size="md" onClick={applyFilters}>
                                <Filter className="w-4 h-4 mr-1.5" /> Filter
                            </Button>
                            {(search || statusFilter || branchFilter) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>Clear</Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <ExpensesTable 
                        expenses={expenseList} 
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onApprove={handleApprove}
                        onReject={handleReject}
                        onMarkPaid={handleMarkPaid}
                    />
                    <Pagination
                        links={expenses.links}
                        from={expenses.from}
                        to={expenses.to}
                        total={expenses.total}
                    />
                </div>

                <ExpenseModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    expense={editingExpense}
                    dropdownData={dropdownData}
                    branches={branches}
                />
            </div>
        </AppLayout>
    );
}