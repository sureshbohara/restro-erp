import React, { useState } from 'react'; // ⭐ useMemo हटाइयो
import { Head, Link, router } from '@inertiajs/react';
import { ShoppingBag, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import MenuItemsTable from './MenuItemsTable';

export default function MenuItemsIndex({ items = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');

    const list = items?.data ?? [];

    const handleStatus = (id, currentStatus) => {
        router.post(route('menu.items.status', id), { 
            is_active: !Boolean(currentStatus) 
        }, { preserveScroll: true });
    };

    const handleStock = (id, currentStock) => {
        router.post(route('menu.items.stock', id), { 
            in_stock: !Boolean(currentStock) 
        }, { preserveScroll: true });
    };

    const handleDelete = (id, name) => {
        if (window.confirm(`Are you sure you want to delete "${name}"?`)) {
            router.delete(route('menu.items.destroy', id), { preserveScroll: true });
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        router.get(route('menu.items.index'), { 
            search: search.trim(),
            ...filters 
        }, { 
            preserveState: true, 
            preserveScroll: true 
        });
    };

    return (
        <AppLayout>
            <Head title="Menu Items" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Menu Management" 
                        subTitle="Menu Items" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Menu Items', href: route('menu.items.index') },
                        ]} 
                    />
                    <Link href={route('menu.items.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add Menu Item
                        </Button>
                    </Link>
                </div>

           
                <form onSubmit={handleSearchSubmit} className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by name, SKU or category..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </form>

                <MenuItemsTable 
                    items={list} 
                    onStatusChange={handleStatus} 
                    onStockChange={handleStock}
                    onDelete={handleDelete} 
                />
            </div>
        </AppLayout>
    );
}