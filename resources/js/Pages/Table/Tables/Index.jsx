import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Edit3, Trash2, Hash } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import TableFormModal from './TableFormModal'; 

export default function TablesIndex({ tables, filters, floors, sections }) { 
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTable, setEditingTable] = useState(null);

    const list = useMemo(() => tables?.data ?? [], [tables]);
    
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(t => 
            t.name?.toLowerCase().includes(term) || 
            t.code?.toLowerCase().includes(term) ||
            t.floor?.name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openModal = (table = null) => {
        setEditingTable(table);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingTable(null);
    };

    const handleDelete = (table) => {
        if (window.confirm(`Are you sure you want to delete "${table.name}"?`)) {
            router.delete(route('table.tables.destroy', table.id), { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Manage Tables', href: route('table.tables.index') },
    ];

    return (
        <AppLayout>
            <Head title="Manage Tables" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Tables" subTitle="Manage Tables" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={() => openModal()}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Table
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name, code, or floor..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {filtered.length === 0 ? (
                        <div className="p-12 text-center">
                            <Hash className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No tables found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[800px]">
                                <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Name</th>
                                        <th className="table-th">Code</th>
                                        <th className="table-th">Floor</th>
                                        <th className="table-th">Section</th>
                                        <th className="table-th">Capacity</th>
                                        <th className="table-th">Status</th>
                                        <th className="table-th text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {filtered.map((t) => (
                                        <tr key={t.id} className="table-row-hover">
                                            <td className="table-td">
                                                <div className="flex items-center gap-2">
                                                    <Hash className="w-4 h-4 text-gray-400" />
                                                    <span className="font-medium text-gray-900 dark:text-white">{t.name}</span>
                                                    {t.is_virtual && <span className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">Virtual</span>}
                                                </div>
                                            </td>
                                            <td className="table-td font-mono text-sm">{t.code || '—'}</td>
                                            <td className="table-td text-sm">{t.floor?.name || '—'}</td>
                                            <td className="table-td text-sm">{t.section?.name || '—'}</td>
                                            <td className="table-td text-sm">{t.capacity}</td>
                                            <td className="table-td">
                                                <span className={`px-2 py-1 rounded-full text-xs capitalize ${
                                                    t.status === 'available' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' :
                                                    t.status === 'occupied' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                    t.status === 'reserved' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                    'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'
                                                }`}>
                                                    {t.status}
                                                </span>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="outline" size="sm" onClick={() => openModal(t)} className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDelete(t)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <TableFormModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    table={editingTable} 
                    floors={floors}
                    sections={sections} 
                />
            </div>
        </AppLayout>
    );
}