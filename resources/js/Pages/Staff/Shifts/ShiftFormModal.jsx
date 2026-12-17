import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Clock, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ShiftFormModal({ isOpen, onClose, shift = null, branches = [] }) {
    const isEdit = !!shift;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        branch_id: '',
        name: '',
        start_time: '',
        end_time: '',
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (shift) {
                setData({
                    branch_id: shift.branch_id?.toString() || '',
                    name: shift.name || '',
                    start_time: shift.start_time ? shift.start_time.substring(0, 5) : '',
                    end_time: shift.end_time ? shift.end_time.substring(0, 5) : '',
                    is_active: shift.is_active ?? true,
                });
            } else {
                reset();
            }
        }
    }, [isOpen, shift]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? e.target.value : e;
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit 
            ? route('staff.shifts.update', shift.id) 
            : route('staff.shifts.store');
        const method = isEdit ? put : post;
        
        method(url, data, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset();
                onClose(); 
            },
            onError: (validationErrors) => {
                console.error("❌ Validation Errors:", validationErrors);
            }
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Shift' : 'Add New Shift'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Clock className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Define shift timing for a specific branch.
                    </p>
                </div>

                <FormInput 
                    label="Branch" 
                    type="select" 
                    value={data.branch_id} 
                    onChange={handleChange('branch_id')} 
                    error={errors.branch_id} 
                    options={branches} 
                    required 
                    placeholder="Select branch" 
                />

                <FormInput 
                    label="Shift Name" 
                    value={data.name} 
                    onChange={handleChange('name')} 
                    error={errors.name} 
                    required 
                    placeholder="e.g., Morning Shift" 
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Start Time" 
                        type="time" 
                        value={data.start_time} 
                        onChange={handleChange('start_time')} 
                        error={errors.start_time} 
                        required 
                    />
                    <FormInput 
                        label="End Time" 
                        type="time" 
                        value={data.end_time} 
                        onChange={handleChange('end_time')} 
                        error={errors.end_time} 
                        required 
                    />
                </div>

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update Shift' : 'Create Shift'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}