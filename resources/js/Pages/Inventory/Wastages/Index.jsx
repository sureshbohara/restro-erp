import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, AlertTriangle, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import WastagesTable from './WastagesTable';
import WastageModal from './WastageModal';

export default function WastagesIndex({ wastages = {}, filters = {}, items = [], stores = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingWastage, setEditingWastage] = useState(null);

    const wastageList = useMemo(() => wastages?.data ?? [], [wastages]);

    const openCreate = () => { setEditingWastage(null); setIsModalOpen(true); };
    const openEdit = (wastage) => { setEditingWastage(wastage); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingWastage(null); };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this wastage record?')) {
            router.delete(route('inventory.wastages.destroy', id), { preserveScroll: true });
        }
    };

    const applyFilters = () => {
        router.get(route('inventory.wastages.index'), {
            search: search.trim(),
            type: typeFilter,
        }, { preserveState: true, preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Wastage / Damage', href: route('inventory.wastages.index') },
    ];

    return (
        <AppLayout>
            <Head title="Wastage / Damage" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Inventory" subTitle="Wastage / Damage" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Record Wastage
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by item name or reason..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-56">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={typeFilter}
                                onChange={(e) => { setTypeFilter(e.target.value); applyFilters(); }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Types</option>
                                <option value="wastage">Wastage</option>
                                <option value="damage">Damage</option>
                                <option value="expired">Expired</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <WastagesTable wastages={wastageList} onEdit={openEdit} onDelete={handleDelete} />
                    <Pagination links={wastages.links} from={wastages.from} to={wastages.to} total={wastages.total} />
                </div>

                <WastageModal isOpen={isModalOpen} onClose={closeModal} wastage={editingWastage} items={items} stores={stores} />
            </div>
        </AppLayout>
    );
}