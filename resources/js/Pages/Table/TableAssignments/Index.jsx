import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Trash2, UserCheck } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import TableAssignmentFormModal from './TableAssignmentFormModal'; 
import { formatDisplayDate } from '@/Utils/date';
export default function TableAssignmentsIndex({ assignments, filters, tables, staff }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const list = assignments?.data ?? [];

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(a => 
            a.table?.name?.toLowerCase().includes(term) || 
            a.staff?.name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openModal = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => setIsModalOpen(false);

    const handleDelete = (id) => {
        if (window.confirm('Remove this assignment?')) {
            router.delete(route('table.table-assignments.destroy', id), { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Table Assignments', href: route('table.table-assignments.index') },
    ];

    return (
        <AppLayout>
            <Head title="Table Assignments" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Tables" subTitle="Assignments" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openModal}>
                        <Plus className="w-4 h-4 mr-1.5" /> Assign Waiter
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by table or staff name..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {filtered.length === 0 ? (
                        <div className="p-12 text-center">
                            <UserCheck className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No assignments found.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[600px]">
                                <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Table</th>
                                        <th className="table-th">Staff Member</th>
                                        <th className="table-th">Designation</th>
                                        <th className="table-th">Date</th>
                                        <th className="table-th text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {filtered.map((a) => (
                                        <tr key={a.id} className="table-row-hover">
                                            <td className="table-td font-medium text-gray-900 dark:text-white">{a.table?.name}</td>
                                            <td className="table-td">{a.staff?.name}</td>
                                            <td className="table-td">
                                                <span className="text-xs text-gray-500 dark:text-gray-400 capitalize bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded">
                                                    {a.staff?.designation || '—'}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm"> {formatDisplayDate(a.assigned_date)}</td>
                                            <td className="table-td text-right">
                                                <Button variant="outline" size="sm" onClick={() => handleDelete(a.id)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20">
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

           
                <TableAssignmentFormModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    tables={tables} 
                    staff={staff} 
                />
            </div>
        </AppLayout>
    );
}