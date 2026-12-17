import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { ReceiptText, Search, Plus, Pencil, Trash2 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import PriceListFormModal from './PriceListFormModal';
import { formatTime } from '@/Utils/date.js';

export default function PriceListsIndex({ price_lists = {}, menu_items = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingList, setEditingList] = useState(null);

    const list = useMemo(() => price_lists?.data ?? [], [price_lists]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        return term ? list.filter(p => p.name?.toLowerCase().includes(term)) : list;
    }, [list, search]);

    const openCreate = () => { setEditingList(null); setIsModalOpen(true); };
    const openEdit = (priceList) => { setEditingList(priceList); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingList(null); };

    const handleDelete = (id, name) => {
        if (window.confirm(`Delete "${name}"?`)) {
            router.delete(route('menu.price-lists.destroy', id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, status) => {
        router.post(route('menu.price-lists.status', id), { is_active: !status }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Price Lists" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Menu Management" 
                        subTitle="Price Lists" 
                        breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} 
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Price List
                    </Button>
                </div>

             
                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <ReceiptText className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            How Price Lists Work
                        </p>
                        <ul className="text-sm text-emerald-700 dark:text-emerald-400 mt-1 list-disc list-inside space-y-1">
                            <li><strong>Standard:</strong> Default prices used for regular dine-in customers.</li>
                            <li><strong>Happy Hour:</strong> Special discounted prices active during specific time windows (e.g., 4 PM - 7 PM).</li>
                            <li><strong>Seasonal:</strong> Temporary prices valid for a specific date range (e.g., Dashain Festival Menu).</li>
                            <li><strong>Delivery:</strong> Different prices for online/delivery orders (may include delivery charges).</li>
                        </ul>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search price lists..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Name</th>
                                    <th className="table-th">Type</th>
                                    <th className="table-th">Time Range</th>
                                    <th className="table-th">Items</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filtered.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="table-td text-center py-8">
                                            <ReceiptText className="w-12 h-12 mx-auto mb-2 text-gray-400 opacity-30" />
                                            <p className="text-sm text-gray-500">No price lists found</p>
                                        </td>
                                    </tr>
                                ) : (
                                    filtered.map(p => (
                                        <tr key={p.id} className="table-row-hover">
                                            <td className="table-td font-medium text-gray-900 dark:text-white">{p.name}</td>
                                            <td className="table-td capitalize">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                                    {p.type || 'standard'}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300 font-mono">
                                                {p.start_time && p.end_time 
                                                    ? `${formatTime(p.start_time)} - ${formatTime(p.end_time)}` 
                                                    : '—'}
                                            </td>
                                            <td className="table-td">
                                                <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-1 rounded-full text-xs font-medium">
                                                    {p.items?.length || 0} items
                                                </span>
                                            </td>
                                            <td className="table-td">
                                                <button 
                                                    onClick={() => handleStatus(p.id, p.is_active)} 
                                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${p.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                                >
                                                    <span className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${p.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                                </button>
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <Button variant="outline" size="sm" onClick={() => openEdit(p)} className="text-blue-600 border-blue-200 hover:bg-blue-50">
                                                        <Pencil className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => handleDelete(p.id, p.name)} className="text-red-600 border-red-200 hover:bg-red-50">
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

                <PriceListFormModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    priceList={editingList} 
                    menuItems={menu_items} 
                />
            </div>
        </AppLayout>
    );
}