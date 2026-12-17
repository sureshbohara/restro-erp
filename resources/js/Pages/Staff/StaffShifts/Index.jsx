import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Calendar, Search, Plus, Info } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import StaffShiftsTable from './StaffShiftsTable';
import StaffShiftFormModal from './StaffShiftFormModal';

// ⭐ यहाँ staff_options र shift_options receive गर्नुहोस्
export default function StaffShiftsIndex({ staff_shifts = {}, staff_options = [], shift_options = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaffShift, setEditingStaffShift] = useState(null);

    const list = useMemo(() => staff_shifts?.data ?? [], [staff_shifts]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(ss => 
            ss.staff_name?.toLowerCase().includes(term) || 
            ss.shift_name?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openCreate = () => { setEditingStaffShift(null); setIsModalOpen(true); };
    const openEdit = (staffShift) => { setEditingStaffShift(staffShift); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingStaffShift(null); };

    const handleDelete = (staffShift) => {
        if (window.confirm(`Delete this shift assignment?`)) {
            router.delete(route('staff.staff-shifts.destroy', staffShift.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const nextStatus = currentStatus === 'scheduled' ? 'present' : 'scheduled';
        router.post(route('staff.staff-shifts.status', id), { status: nextStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Shift Schedule" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Organization & HR" 
                        subTitle="Shift Schedule" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') }, 
                            { label: 'Shift Schedule', href: route('staff.staff-shifts.index') }
                        ]} 
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Assign Shift
                    </Button>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Weekly Shift Schedule</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">Assign staff members to specific shifts on specific dates. Track attendance status easily.</p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by staff or shift name..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                <StaffShiftsTable 
                    staffShifts={filtered} 
                    onEdit={openEdit} 
                    onDelete={handleDelete} 
                    onStatus={handleStatus} 
                />
                
            
                <StaffShiftFormModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    staffShift={editingStaffShift} 
                    staffOptions={staff_options} 
                    shiftOptions={shift_options} 
                />
            </div>
        </AppLayout>
    );
}