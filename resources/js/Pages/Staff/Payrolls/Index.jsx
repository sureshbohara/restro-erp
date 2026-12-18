import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Banknote, Search, Plus, Info, Zap } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import PayrollsTable from './PayrollsTable';
import PayrollFormModal from './PayrollFormModal';
import GeneratePayrollModal from './GeneratePayrollModal';

export default function PayrollsIndex({ payrolls = {}, branches = [], staff_options = [] }) {
    const [search, setSearch] = useState('');
    const [isManualModalOpen, setIsManualModalOpen] = useState(false);
    const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
    const [editingPayroll, setEditingPayroll] = useState(null);

    const list = useMemo(() => payrolls?.data ?? [], [payrolls]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(p => p.staff_name?.toLowerCase().includes(term) || p.employee_code?.toLowerCase().includes(term));
    }, [list, search]);

    const openManualCreate = () => { setEditingPayroll(null); setIsManualModalOpen(true); };
    const openEdit = (payroll) => { setEditingPayroll(payroll); setIsManualModalOpen(true); };
    const closeManualModal = () => { setIsManualModalOpen(false); setEditingPayroll(null); };

    const openGenerateModal = () => setIsGenerateModalOpen(true);
    const closeGenerateModal = () => setIsGenerateModalOpen(false);

    const handleDelete = (payroll) => {
        if (window.confirm(`Delete this payroll record?`)) {
            router.delete(route('staff.payrolls.destroy', payroll.id), { preserveScroll: true });
        }
    };


    const handleApprove = (id) => {
        if (window.confirm('Are you sure you want to approve this payroll?')) {
            router.post(route('staff.payrolls.approve', id), {}, { preserveScroll: true });
        }
    };

    const handleMarkPaid = (id) => {
        if (window.confirm('Are you sure you want to mark this payroll as PAID? This will create a Journal Entry and cannot be undone.')) {
            router.post(route('staff.payrolls.mark-paid', id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout>
            <Head title="Payroll" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Organization & HR" subTitle="Payroll" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Payroll', href: route('staff.payrolls.index') }
                    ]} />
                    <div className="flex gap-2">
                        <Button variant="secondary" size="md" onClick={openGenerateModal}>
                            <Zap className="w-4 h-4 mr-1.5" /> Auto Generate
                        </Button>
                        <Button variant="primary" size="md" onClick={openManualCreate}>
                            <Plus className="w-4 h-4 mr-1.5" /> Manual Entry
                        </Button>
                    </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Monthly Payroll Management</p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">
                            1. Generate or Create Payroll (Draft) → 2. Approve it → 3. Mark as Paid (Creates Journal Entry).
                        </p>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by staff name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <PayrollsTable
                    payrolls={filtered}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onApprove={handleApprove}
                    onMarkPaid={handleMarkPaid}
                />

                <PayrollFormModal
                    isOpen={isManualModalOpen}
                    onClose={closeManualModal}
                    payroll={editingPayroll}
                    staffOptions={staff_options}
                />

                <GeneratePayrollModal
                    isOpen={isGenerateModalOpen}
                    onClose={closeGenerateModal}
                    branches={branches}
                />
            </div>
        </AppLayout>
    );
}