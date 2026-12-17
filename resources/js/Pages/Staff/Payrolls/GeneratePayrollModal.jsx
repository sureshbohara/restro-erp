import React, { useEffect } from 'react';
import { useForm, router } from '@inertiajs/react';
import { Zap } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function GeneratePayrollModal({ isOpen, onClose, branches = [] }) {
    const currentMonth = new Date().toISOString().substring(0, 7);

    const { data, setData, processing, errors, reset, clearErrors } = useForm({
        branch_id: '',
        month: currentMonth,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            setData('month', currentMonth);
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
        router.post(route('staff.payrolls.generate'), data, {
            preserveScroll: true,
            onSuccess: () => { reset(); onClose(); },
            onError: (validationErrors) => console.error("❌ Generate Errors:", validationErrors)
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Generate Monthly Payroll" size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg">
                    <Zap className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    <p className="text-sm text-amber-700 dark:text-amber-300">Auto-generate payroll for all active staff based on attendance and tips.</p>
                </div>

                <FormInput label="Select Branch" type="select" value={data.branch_id} onChange={handleChange('branch_id')} error={errors.branch_id} options={branches} required placeholder="Choose a branch" />
                <FormInput label="Month" type="month" value={data.month} onChange={handleChange('month')} error={errors.month} required />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing || !data.branch_id || !data.month}>
                        <Zap className="w-4 h-4 mr-1.5" /> Generate Payroll
                    </Button>
                </div>
            </form>
        </Modal>
    );
}