import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Plus, Search, Check, X, UserCheck, AlertCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReservationFormModal from './ReservationFormModal'; 
import { formatDisplayDate } from '@/Utils/date';
const STATUS_CONFIG = {
    pending: { label: 'Pending', color: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400' },
    confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    seated: { label: 'Seated', color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    no_show: { label: 'No Show', color: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
};

export default function ReservationsIndex({ reservations, filters, tables, customers }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const list = useMemo(() => reservations?.data ?? [], [reservations]);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(res => 
            res.customer_name?.toLowerCase().includes(term) || 
            res.phone?.toLowerCase().includes(term) ||
            res.table?.name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openModal = (reservation = null) => {
        setEditing(reservation);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditing(null);
    };

    const handleAction = (id, action) => {
        router.post(route(`table.reservations.${action}`, id), {}, { preserveScroll: true });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Reservations', href: route('table.reservations.index') },
    ];

    return (
        <AppLayout>
            <Head title="Reservations" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Tables" subTitle="Reservations" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={() => openModal()}>
                        <Plus className="w-4 h-4 mr-1.5" /> New Reservation
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by name, phone, or table..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {filtered.length === 0 ? (
                        <div className="p-12 text-center">
                            <AlertCircle className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No reservations found.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px]">
                                <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Guest</th>
                                        <th className="table-th">Table</th>
                                        <th className="table-th">Date</th>
                                        <th className="table-th">Time</th>
                                        <th className="table-th">Guests</th>
                                        <th className="table-th">Status</th>
                                        <th className="table-th text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {filtered.map((res) => {
                                        const config = STATUS_CONFIG[res.status] || STATUS_CONFIG.pending;
                                        return (
                                            <tr key={res.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <p className="font-medium text-gray-900 dark:text-white">{res.customer_name}</p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">{res.phone}</p>
                                                </td>
                                                <td className="table-td">{res.table?.name || <span className="text-gray-400 italic">Not Assigned</span>}</td>
                                                <td className="table-td text-sm"> {formatDisplayDate(res.reservation_date)} </td>
                                                <td className="table-td font-mono text-sm">{res.reservation_time}</td>
                                                <td className="table-td text-center">{res.guests}</td>
                                                <td className="table-td">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>{config.label}</span>
                                                </td>
                                                <td className="table-td text-right">
                                                    <div className="flex items-center justify-end gap-1">
                                                        {res.status === 'pending' && (
                                                            <button onClick={() => handleAction(res.id, 'confirm')} className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded" title="Confirm">
                                                                <Check className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                        {res.status === 'confirmed' && (
                                                            <button onClick={() => handleAction(res.id, 'seat')} className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded" title="Seat Guest">
                                                                <UserCheck className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                        {['pending', 'confirmed'].includes(res.status) && (
                                                            <button onClick={() => handleAction(res.id, 'cancel')} className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded" title="Cancel">
                                                                <X className="w-4 h-4" />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

    
                <ReservationFormModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    reservation={editing} 
                    tables={tables} 
                    customers={customers} 
                />
            </div>
        </AppLayout>
    );
}