import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { formatDate } from '@/Utils/date';

export default function FinancialPeriodModal({ isOpen, onClose, period = null, branches = [] }) {
    const isEdit = !!period;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        branch_id: period?.branch_id || '',
        name: period?.name || '',
        start_date: period?.start_date ? formatDate(period.start_date) : '',
        end_date: period?.end_date ? formatDate(period.end_date) : '',
        status: period?.status || 'open',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (period) {
                setData({
                    branch_id: period.branch_id || '',
                    name: period.name || '',
                    start_date: period.start_date ? formatDate(period.start_date) : '',
                    end_date: period.end_date ? formatDate(period.end_date) : '',
                    status: period.status || 'open',
                });
            } else {
                reset();
                setData('status', 'open');
            }
        }
    }, [isOpen, period]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('accounting.financial-periods.update', period.id)
            : route('accounting.financial-periods.store');

        method(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={isEdit ? 'Edit Financial Period' : 'Add Financial Period'}
            size="md"
        >
            <form onSubmit={submit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Branch *
                    </label>
                    <select
                        value={data.branch_id}
                        onChange={(e) => setData('branch_id', e.target.value)}
                        className="inputClass w-full"
                        required
                    >
                        <option value="">Select Branch</option>
                        {branches.map((b) => (
                            <option key={b.id} value={b.id}>
                                {b.name}
                            </option>
                        ))}
                    </select>
                    {errors.branch_id && (
                        <p className="text-red-500 text-xs mt-1">{errors.branch_id}</p>
                    )}
                </div>

                <FormInput
                    label="Period Name"
                    value={data.name}
                    onChange={(v) => setData('name', v)}
                    error={errors.name}
                    required
                    placeholder="e.g., FY 2081/82"
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Start Date"
                        type="date"
                        value={data.start_date}
                        onChange={(v) => setData('start_date', v)}
                        error={errors.start_date}
                        required
                    />

                    <FormInput
                        label="End Date"
                        type="date"
                        value={data.end_date}
                        onChange={(v) => setData('end_date', v)}
                        error={errors.end_date}
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Status *
                    </label>
                    <select
                        value={data.status}
                        onChange={(e) => setData('status', e.target.value)}
                        className="inputClass w-full"
                        required
                    >
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                    </select>
                    {errors.status && (
                        <p className="text-red-500 text-xs mt-1">{errors.status}</p>
                    )}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}