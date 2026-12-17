import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, ShoppingBag, Filter, Plus, AlertTriangle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ItemsTable from './ItemsTable';
import ItemModal from './ItemModal';
import Pagination from '@/Components/Shared/Pagination';

export default function ItemsIndex({ items = {}, filters = {}, categories = [], units = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [categoryFilter, setCategoryFilter] = useState(filters.category || '');
    const [lowStock, setLowStock] = useState(filters.low_stock === '1');

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const itemList = useMemo(() => items?.data ?? [], [items]);

    const applyFilters = () => {
        router.get(route('inventory.items.index'), {
            search: search.trim(),
            category: categoryFilter,
            low_stock: lowStock ? '1' : '',
        }, { preserveState: true, preserveScroll: true });
    };

    const openCreate = () => {
        setEditingItem(null);
        setIsModalOpen(true);
    };

    const openEdit = (item) => {
        setEditingItem(item);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingItem(null);
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure? This will fail if the item has active stock.')) {
            router.delete(route('inventory.items.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('inventory.items.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Inventory', href: '#' },
        { label: 'Raw Materials', href: route('inventory.items.index') },
    ];

    return (
        <AppLayout>
            <Head title="Raw Materials (Items)" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Inventory" subTitle="Raw Materials (Items)" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Item
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, SKU, or category..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <div className="relative w-full md:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                            <select
                                value={categoryFilter}
                                onChange={(e) => { setCategoryFilter(e.target.value); applyFilters(); }}
                                className="inputClass pl-10 appearance-none cursor-pointer"
                            >
                                <option value="">All Categories</option>
                                {categories.map((cat, i) => (
                                    <option key={i} value={cat.value}>{cat.label}</option>
                                ))}
                            </select>
                        </div>
                        <label className="flex items-center gap-2 p-2 border border-gray-300 dark:border-slate-600 rounded-lg cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-700">
                            <input
                                type="checkbox"
                                checked={lowStock}
                                onChange={(e) => { setLowStock(e.target.checked); applyFilters(); }}
                                className="w-4 h-4 rounded text-red-600 focus:ring-red-500"
                            />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Low Stock
                            </span>
                        </label>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <ItemsTable
                        items={itemList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatus={handleStatus}
                    />
                    <Pagination
                        links={items.links}
                        from={items.from}
                        to={items.to}
                        total={items.total}
                    />
                </div>

                <ItemModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    item={editingItem}
                    units={units}
                    categories={categories}
                />
            </div>
        </AppLayout>
    );
}