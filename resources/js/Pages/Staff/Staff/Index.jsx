import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Users, Search, Plus, Info } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import StaffTable from './StaffTable';
import StaffFormModal from './StaffFormModal';

export default function StaffIndex({ staff = {}, branches = [], designations = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingStaff, setEditingStaff] = useState(null);

    const list = useMemo(() => staff?.data ?? [], [staff]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(s => s.name?.toLowerCase().includes(term) || s.employee_code?.toLowerCase().includes(term) || s.branch_name?.toLowerCase().includes(term));
    }, [list, search]);

    const openCreate = () => { setEditingStaff(null); setIsModalOpen(true); };
    const openEdit = (staff) => { setEditingStaff(staff); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingStaff(null); };

    const handleDelete = (staff) => {
        if (window.confirm(`Are you sure you want to delete "${staff.name}"?`)) {
            router.delete(route('staff.staff.destroy', staff.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        const nextStatus = currentStatus === 'active' ? 'inactive' : 'active';
        router.post(route('staff.staff.status', id), { status: nextStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Staff / Employees" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization & HR" subTitle="Staff / Employees" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }, { label: 'Staff', href: route('staff.staff.index') }]} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Staff
                    </Button>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Manage Your Team Members</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">Add employees, assign roles, set salaries, and track their performance across branches.</p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name, code or branch..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <StaffTable staff={filtered} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />
                <StaffFormModal isOpen={isModalOpen} onClose={closeModal} staff={editingStaff} branches={branches} designations={designations} />
            </div>
        </AppLayout>
    );
}