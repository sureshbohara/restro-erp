import React, { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { CheckCircle, Search, Plus, Info, Zap } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import AttendancesTable from './AttendancesTable';
import AttendanceFormModal from './AttendanceFormModal';
import BulkMarkPresentModal from './BulkMarkPresentModal'; 

export default function AttendancesIndex({ attendances = {}, branches = [], staff_options = [] }) {
    const [search, setSearch] = useState('');
    

    const [isManualModalOpen, setIsManualModalOpen] = useState(false);
    const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
    
    const [editingAttendance, setEditingAttendance] = useState(null);

    const list = useMemo(() => attendances?.data ?? [], [attendances]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(a => a.staff_name?.toLowerCase().includes(term) || a.employee_code?.toLowerCase().includes(term));
    }, [list, search]);


    const openManualCreate = () => { setEditingAttendance(null); setIsManualModalOpen(true); };
    const openEdit = (attendance) => { setEditingAttendance(attendance); setIsManualModalOpen(true); };
    const closeManualModal = () => { setIsManualModalOpen(false); setEditingAttendance(null); };


    const openBulkModal = () => setIsBulkModalOpen(true);
    const closeBulkModal = () => setIsBulkModalOpen(false);

    const handleDelete = (attendance) => {
        if (window.confirm(`Delete this attendance record?`)) {
            router.delete(route('staff.attendances.destroy', attendance.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const nextStatus = currentStatus === 'present' ? 'absent' : 'present';
        router.post(route('staff.attendances.status', id), { status: nextStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Attendance" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization & HR" subTitle="Attendance" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') }, 
                        { label: 'Attendance', href: route('staff.attendances.index') }
                    ]} />
                    <div className="flex gap-2">

                        <Button variant="secondary" size="md" onClick={openBulkModal}>
                            <Zap className="w-4 h-4 mr-1.5" /> Bulk Mark Present
                        </Button>
                        <Button variant="primary" size="md" onClick={openManualCreate}>
                            <Plus className="w-4 h-4 mr-1.5" /> Manual Entry
                        </Button>
                    </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Daily Attendance Tracking</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">Track check-in/out times, working hours, and attendance status. Staff can self check-in via system login or biometric.</p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by staff name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <AttendancesTable attendances={filtered} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />
                
     
                <AttendanceFormModal 
                    isOpen={isManualModalOpen} 
                    onClose={closeManualModal} 
                    attendance={editingAttendance} 
                    staffOptions={staff_options} 
                />

           
                <BulkMarkPresentModal 
                    isOpen={isBulkModalOpen} 
                    onClose={closeBulkModal} 
                    branches={branches} 
                />
            </div>
        </AppLayout>
    );
}