import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { FolderTree, Search, Plus, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CategoryFormModal from './CategoryFormModal';

export default function CategoriesIndex({ categories = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const list = useMemo(() => categories?.data ?? [], [categories]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return term ? list.filter(c => c.name?.toLowerCase().includes(term)) : list;
    }, [list, search]);

    const handleDelete = (id, name) => {
        if (window.confirm(`Delete "${name}"?`)) router.delete(route('menu.categories.destroy', id), { preserveScroll: true });
    };
    const handleStatus = (id, status) => router.post(route('menu.categories.status', id), { is_active: !status }, { preserveScroll: true });

    return (
        <AppLayout>
            <Head title="Menu Categories" />
            <div className="space-y-3">
                <div className="flex justify-between items-center">
                    <Breadcrumb title="Menu Management" subTitle="Categories" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />
                    <Button variant="primary" onClick={() => { setEditingCategory(null); setIsModalOpen(true); }}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Category
                    </Button>
                </div>
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search categories..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>
                <div className="card overflow-hidden">
                    <table className="w-full min-w-[700px]">
                        <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                            <tr>
                                <th className="table-th">Name</th>
                                <th className="table-th">Parent</th>
                                <th className="table-th">Sort Order</th>
                                <th className="table-th">Status</th>
                                <th className="table-th text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                            {filtered.length === 0 ? (
                                <tr><td colSpan="5" className="table-td text-center py-8 text-gray-500">No categories found</td></tr>
                            ) : (
                                filtered.map(c => (
                                    <tr key={c.id} className="table-row-hover">
                                        <td className="table-td font-medium">{c.name}</td>
                                        <td className="table-td text-sm text-gray-600 dark:text-gray-300">{c.parent?.name || '—'}</td>
                                        <td className="table-td text-sm text-gray-600 dark:text-gray-300">{c.sort_order || 0}</td>
                                        <td className="table-td">
                                            <button onClick={() => handleStatus(c.id, c.is_active)} className={`relative inline-flex h-6 w-11 items-center rounded-full ${c.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                                <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${c.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                            </button>
                                        </td>
                                        <td className="table-td text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => { setEditingCategory(c); setIsModalOpen(true); }}><Pencil className="w-3.5 h-3.5" /></Button>
                                                <Button variant="outline" size="sm" onClick={() => handleDelete(c.id, c.name)} className="text-red-600"><Trash2 className="w-3.5 h-3.5" /></Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <CategoryFormModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} category={editingCategory} parentCategories={list.map(c => ({ value: c.id, label: c.name }))} />
            </div>
        </AppLayout>
    );
}