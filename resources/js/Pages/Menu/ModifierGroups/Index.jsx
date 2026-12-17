import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Layers, Search, Plus, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ModifierGroupFormModal from './ModifierGroupFormModal';

export default function ModifierGroupsIndex({ groups = {} }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingGroup, setEditingGroup] = useState(null);

    const list = useMemo(() => groups?.data ?? [], [groups]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(g => g.name?.toLowerCase().includes(term));
    }, [list, search]);

    const openCreate = () => { setEditingGroup(null); setIsModalOpen(true); };
    const openEdit = (group) => { setEditingGroup(group); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingGroup(null); };

    const handleDelete = (id, name) => {
        if (window.confirm(`Delete "${name}"?`)) {
            router.delete(route('menu.modifier-groups.destroy', id), { preserveScroll: true });
        }
    };

    return (
        <AppLayout>
            <Head title="Modifier Groups" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Menu Management" subTitle="Modifiers & Add-ons" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Modifier Group
                    </Button>
                </div>

             
                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Layers className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            How Modifier Groups Work
                        </p>
                        <ul className="text-sm text-emerald-700 dark:text-emerald-400 mt-1 list-disc list-inside space-y-1">
                            <li><strong>Required:</strong> Whether the customer must pick at least one option from this group (e.g., 'Size' is required, but 'Extra Cheese' is optional).</li>
                            <li><strong>Min Selection:</strong> The minimum number of options the customer must select (typically 1 when Required is enabled).</li>
                            <li><strong>Max Selection:</strong> The maximum number of options the customer can select (e.g., limit 'Extra Toppings' to a maximum of 3).</li>
                        </ul>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search groups..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Group Name</th>
                                    <th className="table-th">Required</th>
                                    <th className="table-th">Min/Max Selection</th>
                                    <th className="table-th">Options</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="table-td text-center py-8">
                                            <Layers className="w-12 h-12 mx-auto mb-2 text-gray-400 opacity-30" />
                                            <p className="text-sm text-gray-500">No modifier groups found</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map(g => (
                                        <tr key={g.id} className="table-row-hover">
                                            <td className="table-td font-medium text-gray-900 dark:text-white">{g.name}</td>
                                            <td className="table-td">
                                                <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${g.is_required ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400'}`}>
                                                    {g.is_required ? 'Required' : 'Optional'}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{g.min_selection} - {g.max_selection}</td>
                                            <td className="table-td">
                                                <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-1 rounded-full text-xs font-medium">
                                                    {g.modifiers?.length || 0} options
                                                </span>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="outline" size="sm" onClick={() => openEdit(g)} className="text-blue-600 border-blue-200 hover:bg-blue-50">
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDelete(g.id, g.name)} className="text-red-600 border-red-200 hover:bg-red-50">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                <ModifierGroupFormModal isOpen={isModalOpen} onClose={closeModal} group={editingGroup} />
            </div>
        </AppLayout>
    );
}