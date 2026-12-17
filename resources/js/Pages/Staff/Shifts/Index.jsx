import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Clock, Search, Plus, Info } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ShiftsTable from './ShiftsTable';
import ShiftFormModal from './ShiftFormModal';

export default function ShiftsIndex({ shifts = {}, branches = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingShift, setEditingShift] = useState(null);

    const list = useMemo(() => shifts?.data ?? [], [shifts]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(s => s.name?.toLowerCase().includes(term) || s.branch_name?.toLowerCase().includes(term));
    }, [list, search]);

    const openCreate = () => { setEditingShift(null); setIsModalOpen(true); };
    const openEdit = (shift) => { setEditingShift(shift); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingShift(null); };

    const handleDelete = (shift) => {
        if (window.confirm(`Delete "${shift.name}"?`)) router.delete(route('staff.shifts.destroy', shift.id), { preserveScroll: true });
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('staff.shifts.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Shifts" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization & HR" subTitle="Shifts" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }, { label: 'Shifts', href: route('staff.shifts.index') }]} />
                    <Button variant="primary" size="md" onClick={openCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Shift</Button>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Define Shift Timings</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">Create morning, evening, or night shifts for each branch. Staff can then be assigned to these shifts.</p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by shift name or branch..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <ShiftsTable shifts={filtered} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />
                <ShiftFormModal isOpen={isModalOpen} onClose={closeModal} shift={editingShift} branches={branches} />
            </div>
        </AppLayout>
    );
}