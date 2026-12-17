import React, { useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import { Zap } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function BulkMarkPresentModal({ isOpen, onClose, branches = [] }) {
    const today = new Date().toISOString().split('T')[0];
    const { data, setData, processing, errors, reset, clearErrors } = useForm({
        branch_id: '',
        date: today,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            setData('date', today);
        } else {
            reset();
        }
    }, [isOpen]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? e.target.value : e;
        setData(field, value);
    };
    const submit = (e) => {
        e.preventDefault();
        router.post(route('staff.attendances.bulk-mark-present'), data, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
            onError: (validationErrors) => {
                console.error("❌ Bulk Mark Errors:", validationErrors);
            }
        });
    };
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Bulk Mark Attendance" size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">
                        Mark all active staff members of a branch as 'Present' for a specific date.
                    </p>
                </div>

                <FormInput 
                    label="Select Branch" 
                    type="select" 
                    value={data.branch_id} 
                    onChange={handleChange('branch_id')} 
                    error={errors.branch_id} 
                    options={branches} 
                    required 
                    placeholder="Choose a branch" 
                />

                <FormInput 
                    label="Attendance Date" 
                    type="date" 
                    value={data.date} 
                    onChange={handleChange('date')} 
                    error={errors.date} 
                    required 
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing} disabled={processing || !data.branch_id || !data.date}>
                        <Zap className="w-4 h-4 mr-1.5" /> Mark All Present
                    </Button>
                </div>
            </form>
        </Modal>
    );
}