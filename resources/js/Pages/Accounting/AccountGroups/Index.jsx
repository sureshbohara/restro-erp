import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Plus, FolderTree } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import AccountGroupsTable from './AccountGroupsTable';
import AccountGroupModal from './AccountGroupModal';

export default function AccountGroupsIndex({ groups = {}, filters = {}, types = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);

    const groupList = useMemo(() => groups?.data ?? [], [groups]);

    const openCreate = () => {
        setEditingGroup(null);
        setIsModalOpen(true);
    };

    const openEdit = (group) => {
        setEditingGroup(group);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingGroup(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this account group?')) {
            router.delete(route('accounting.account-groups.destroy', id), {
                preserveScroll: true,
            });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(
            route('accounting.account-groups.status', id),
            { is_active: !currentStatus },
            { preserveScroll: true }
        );
    };

    const applyFilters = () => {
        router.get(
            route('accounting.account-groups.index'),
            { search: search.trim(), type: typeFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setTypeFilter('');
        router.get(route('accounting.account-groups.index'), {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <AppLayout>
            <Head title="Account Groups" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Account Groups"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Account Groups', href: route('accounting.account-groups.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Group
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative w-full md:w-1/3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search groups..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10 w-full"
                            />
                        </div>

                        <select
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Types</option>
                            {types.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <Button variant="primary" size="md" onClick={applyFilters}>
                                <Filter className="w-4 h-4 mr-1.5" /> Filter
                            </Button>
                            {(search || typeFilter) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <AccountGroupsTable
                        groups={groupList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatus={handleStatus}
                    />
                    <Pagination
                        links={groups.links}
                        from={groups.from}
                        to={groups.to}
                        total={groups.total}
                    />
                </div>

                <AccountGroupModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    group={editingGroup}
                    types={types}
                />
            </div>
        </AppLayout>
    );
}