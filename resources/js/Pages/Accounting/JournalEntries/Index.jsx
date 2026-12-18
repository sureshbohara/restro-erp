import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Filter, Plus, FileSpreadsheet } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import JournalEntriesTable from './JournalEntriesTable';

export default function JournalEntriesIndex({ entries = {}, filters = {}, branches = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || '');
    const [branchFilter, setBranchFilter] = useState(filters.branch_id || '');

    const entryList = useMemo(() => entries?.data ?? [], [entries]);

    const openCreate = () => {
        router.visit(route('accounting.journal-entries.create'));
    };

    const applyFilters = () => {
        router.get(
            route('accounting.journal-entries.index'),
            { 
                search: search.trim(), 
                status: statusFilter, 
                branch_id: branchFilter 
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('');
        setBranchFilter('');
        router.get(route('accounting.journal-entries.index'), {}, { preserveState: true, preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Journal Entries" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Journal Entries"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Journal Entries', href: route('accounting.journal-entries.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Entry
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative w-full md:w-1/3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by Entry No..."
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
                            <option value="draft">Draft</option>
                            <option value="posted">Posted</option>
                            <option value="void">Void</option>
                        </select>

                        <select
                            value={branchFilter}
                            onChange={(e) => setBranchFilter(e.target.value)}
                            className="inputClass w-full md:w-1/4"
                        >
                            <option value="">All Branches</option>
                            {branches.map((branch) => (
                                <option key={branch.id} value={branch.id}>
                                    {branch.name}
                                </option>
                            ))}
                        </select>

                        <div className="flex gap-2">
                            <Button variant="primary" size="md" onClick={applyFilters}>
                                <Filter className="w-4 h-4 mr-1.5" /> Filter
                            </Button>
                            {(search || statusFilter || branchFilter) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>
                                    Clear
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <JournalEntriesTable entries={entryList} />
                    <Pagination
                        links={entries.links}
                        from={entries.from}
                        to={entries.to}
                        total={entries.total}
                    />
                </div>
            </div>
        </AppLayout>
    );
}