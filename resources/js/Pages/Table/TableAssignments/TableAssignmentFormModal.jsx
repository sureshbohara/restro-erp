import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { UserCheck, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function TableAssignmentFormModal({ isOpen, onClose, tables = [], staff = [] }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        table_id: '',
        staff_id: '',
        assigned_date: new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            reset();
        }
    }, [isOpen]);

    const submit = (e) => {
        e.preventDefault();
        post(route('table.table-assignments.store'), data, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset(); 
                onClose(); 
            } 
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Assign Waiter to Table" size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <UserCheck className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">Assign a staff member to manage a specific table for the day.</p>
                </div>

                <FormInput 
                    label="Table" 
                    type="select" 
                    value={data.table_id} 
                    onChange={(v) => setData('table_id', v)} 
                    error={errors.table_id}
                    options={tables.map((t) => ({ value: t.id, label: t.name }))} 
                    required 
                />
                
                <FormInput 
                    label="Staff Member" 
                    type="select" 
                    value={data.staff_id} 
                    onChange={(v) => setData('staff_id', v)} 
                    error={errors.staff_id}
                    options={staff.map((s) => ({ value: s.id, label: `${s.name} (${s.designation})` }))} 
                    required 
                />
                
                <FormInput 
                    label="Date" 
                    type="date" 
                    value={data.assigned_date} 
                    onChange={(v) => setData('assigned_date', v)} 
                    error={errors.assigned_date}
                    required 
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> Assign
                    </Button>
                </div>
            </form>
        </Modal>
    );
}