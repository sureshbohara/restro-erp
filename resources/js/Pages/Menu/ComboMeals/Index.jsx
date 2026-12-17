import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Package, Search, Plus, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ComboMealFormModal from './ComboMealFormModal';

export default function ComboMealsIndex({ combos = {}, menu_items = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCombo, setEditingCombo] = useState(null);

    const list = useMemo(() => combos?.data ?? [], [combos]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return term ? list.filter(c => c.name?.toLowerCase().includes(term)) : list;
    }, [list, search]);

    const openCreate = () => { setEditingCombo(null); setIsModalOpen(true); };
    const openEdit = (combo) => { setEditingCombo(combo); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingCombo(null); };

    const handleDelete = (id, name) => {
        if (window.confirm(`Delete "${name}"?`)) {
            router.delete(route('menu.combo-meals.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const newStatus = currentStatus === true ? false : true;
        
        router.post(route('menu.combo-meals.status', id), { 
            is_active: newStatus 
        }, { 
            preserveScroll: true,
            preserveState: true 
        });
    };

    return (
        <AppLayout>
            <Head title="Combo Meals" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Menu Management" subTitle="Combo Meals" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Combo Meal
                    </Button>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Package className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            How Combo Meals Work
                        </p>
                        <ul className="text-sm text-emerald-700 dark:text-emerald-400 mt-1 list-disc list-inside space-y-1">
                            <li><strong>Bundled Pricing:</strong> Group multiple menu items together and offer them at a special, discounted combo price.</li>
                            <li><strong>Flexible Quantities:</strong> Specify the exact quantity of each item included in the combo (e.g., 2 Momos + 1 Coke).</li>
                            <li><strong>Streamlined Ordering:</strong> Makes it faster for staff to enter popular combinations and ensures consistent pricing for customers.</li>
                        </ul>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search combos..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Combo Name</th>
                                    <th className="table-th">Combo Price</th>
                                    <th className="table-th">Items Count</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="table-td text-center py-8">
                                            <Package className="w-12 h-12 mx-auto mb-2 text-gray-400 opacity-30" />
                                            <p className="text-sm text-gray-500">No combo meals found</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map(c => (
                                        <tr key={c.id} className="table-row-hover">
                                            <td className="table-td font-medium text-gray-900 dark:text-white">{c.name}</td>
                                            <td className="table-td font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                                                Rs. {Number(c.combo_price || 0).toLocaleString()}
                                            </td>
                                            <td className="table-td">
                                                <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-1 rounded-full text-xs font-medium">
                                                    {c.items?.length || 0} items
                                                </span>
                                            </td>
                                            <td className="table-td">
                                                <button 
                                                    onClick={() => handleStatus(c.id, c.is_active)} 
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${c.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                                >
                                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${c.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                                </button>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="outline" size="sm" onClick={() => openEdit(c)} className="text-blue-600 border-blue-200 hover:bg-blue-50">
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDelete(c.id, c.name)} className="text-red-600 border-red-200 hover:bg-red-50">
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

                <ComboMealFormModal isOpen={isModalOpen} onClose={closeModal} combo={editingCombo} menuItems={menu_items} />
            </div>
        </AppLayout>
    );
}