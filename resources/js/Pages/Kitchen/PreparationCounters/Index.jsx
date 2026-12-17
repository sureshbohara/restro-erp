import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Edit3, Trash2, Layers, Info } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import PreparationCounterFormModal from './PreparationCounterFormModal';

export default function PreparationCountersIndex({ counters, filters }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCounter, setEditingCounter] = useState(null);

    const list = useMemo(() => counters?.data ?? [], [counters]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(c => c.name?.toLowerCase().includes(term) || c.printer_ip?.toLowerCase().includes(term));
    }, [list, search]);

    const openModal = (counter = null) => { setEditingCounter(counter); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingCounter(null); };
    
    const handleDelete = (counter) => {
        if (window.confirm(`Are you sure you want to delete "${counter.name}"?`)) {
            router.delete(route('kitchen.preparation-counters.destroy', counter.id), { preserveScroll: true });
        }
    };

    const toggleStatus = (counter) => {
        router.post(route('kitchen.preparation-counters.status', counter.id), { is_active: !counter.is_active }, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Preparation Counters', href: route('kitchen.preparation-counters.index') },
    ];

    return (
        <AppLayout>
            <Head title="Preparation Counters" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Kitchen" subTitle="Preparation Counters" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={() => openModal()}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Counter
                    </Button>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                     <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">How Preparation Counters Work</p>
                        <ul className="text-sm text-emerald-700 dark:text-emerald-400 mt-1 list-disc list-inside space-y-1">
                            <li><strong>Station Routing:</strong> Orders are automatically split and sent to specific counters (e.g., Main Kitchen, Bar).</li>
                            <li><strong>Network Printing:</strong> Add a valid IP address to enable automatic KOT printing to the station's thermal printer.</li>
                            <li><strong>Active Status:</strong> Only 'Active' counters will appear in the KDS dropdown and receive new orders.</li>
                        </ul>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or printer IP..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {filtered.length === 0 ? (
                        <div className="p-12 text-center">
                            <Layers className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No preparation counters found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[700px]">
                                <thead className="bg-indigo-50 dark:bg-indigo-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Name</th>
                                        <th className="table-th">Printer IP</th>
                                        <th className="table-th">Status</th>
                                        <th className="table-th text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {filtered.map((c) => (
                                        <tr key={c.id} className="table-row-hover">
                                            <td className="table-td">
                                                <div className="flex items-center gap-2">
                                                    <Layers className="w-4 h-4 text-indigo-500" />
                                                    <span className="font-medium text-gray-900 dark:text-white">{c.name}</span>
                                                </div>
                                            </td>
                                            <td className="table-td font-mono text-sm">{c.printer_ip || <span className="text-gray-400 italic">Not Set</span>}</td>
                                            <td className="table-td">
                                                <button onClick={() => toggleStatus(c)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${c.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                                    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${c.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                                </button>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="outline" size="sm" onClick={() => openModal(c)} className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDelete(c)} className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20">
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

                <PreparationCounterFormModal isOpen={isModalOpen} onClose={closeModal} counter={editingCounter} />
            </div>
        </AppLayout>
    );
}