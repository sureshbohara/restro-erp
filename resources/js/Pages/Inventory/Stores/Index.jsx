import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Building2, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import StoreTable from './StoreTable';
import StoreModal from './StoreModal';

export default function StoresIndex({ stores = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [typeFilter, setTypeFilter] = useState(filters.type || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStore, setEditingStore] = useState(null);

    const storeList = useMemo(() => stores?.data ?? [], [stores]);

    const openCreate = () => { setEditingStore(null); setIsModalOpen(true); };
    const openEdit = (store) => { setEditingStore(store); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingStore(null); };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this store?')) {
            router.delete(route('inventory.stores.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('inventory.stores.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Stores', href: route('inventory.stores.index') },
    ];

    return (
        <AppLayout>
            <Head title="Stores / Warehouses" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Inventory" subTitle="Stores / Warehouses" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Store
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name or code..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && router.get(route('inventory.stores.index'), { search: search.trim(), type: typeFilter }, { preserveState: true })}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={typeFilter}
                                onChange={(e) => { setTypeFilter(e.target.value); router.get(route('inventory.stores.index'), { search: search.trim(), type: e.target.value }, { preserveState: true }); }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Types</option>
                                <option value="main">Main</option>
                                <option value="kitchen">Kitchen</option>
                                <option value="bar">Bar</option>
                                <option value="central">Central</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <StoreTable stores={storeList} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />
                    <Pagination links={stores.links} from={stores.from} to={stores.to} total={stores.total} />
                </div>

                <StoreModal isOpen={isModalOpen} onClose={closeModal} store={editingStore} />
            </div>
        </AppLayout>
    );
}