import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Plus, BookOpen } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import AccountsTable from './AccountsTable';
import AccountModal from './AccountModal';

export default function AccountsIndex({ accounts = {}, filters = {}, groups = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [groupFilter, setGroupFilter] = useState(filters.account_group_id || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingAccount, setEditingAccount] = useState(null);

    const accountList = useMemo(() => accounts?.data ?? [], [accounts]);

    const openCreate = () => {
        setEditingAccount(null);
        setIsModalOpen(true);
    };

    const openEdit = (account) => {
        setEditingAccount(account);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingAccount(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this account?')) {
            router.delete(route('accounting.accounts.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(
            route('accounting.accounts.status', id),
            { is_active: !currentStatus },
            { preserveScroll: true }
        );
    };

    const applyFilters = () => {
        router.get(
            route('accounting.accounts.index'),
            { search: search.trim(), account_group_id: groupFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setGroupFilter('');
        router.get(route('accounting.accounts.index'), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Chart of Accounts" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Chart of Accounts"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Accounts', href: route('accounting.accounts.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Account
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative w-full">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search accounts..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10 w-full"
                            />
                        </div>

                        <select
                            value={groupFilter}
                            onChange={(e) => setGroupFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Groups</option>
                            {groups.map((g) => (
                                <option key={g.id} value={g.id}>
                                    {g.name}
                                </option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <Button variant="primary" size="md" onClick={applyFilters}>
                                <Filter className="w-4 h-4 mr-1.5" /> Filter
                            </Button>
                            {(search || groupFilter) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <AccountsTable
                        accounts={accountList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatus={handleStatus}
                    />
                    <Pagination
                        links={accounts.links}
                        from={accounts.from}
                        to={accounts.to}
                        total={accounts.total}
                    />
                </div>

                <AccountModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    account={editingAccount}
                    groups={groups}
                />
            </div>
        </AppLayout>
    );
}