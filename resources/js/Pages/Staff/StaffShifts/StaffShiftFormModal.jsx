import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Calendar, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';
import { formatDate } from '@/Utils/date.js'; // ⭐ Date format को लागि

export default function StaffShiftFormModal({ isOpen, onClose, staffShift = null, staffOptions = [], shiftOptions = [] }) {
    const isEdit = !!staffShift;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        staff_id: '',
        shift_id: '',
        shift_date: '',
        status: 'scheduled',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (staffShift) {
                setData({

                    staff_id: staffShift.staff_id?.toString() || '',
                    shift_id: staffShift.shift_id?.toString() || '',
                    shift_date: formatDate(staffShift.shift_date) || '',
                    status: staffShift.status || 'scheduled',
                });
            } else {
                reset();
            }
        }
    }, [isOpen, staffShift]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? e.target.value : e;
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit 
            ? route('staff.staff-shifts.update', staffShift.id) 
            : route('staff.staff-shifts.store');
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Assignment' : 'Assign Shift'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Calendar className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Assign a staff member to a specific shift on a date.
                    </p>
                </div>

                {/* ⭐ Text बाट Select मा परिवर्तन गरियो */}
                <FormInput 
                    label="Staff Member" 
                    type="select" 
                    value={data.staff_id} 
                    onChange={handleChange('staff_id')} 
                    error={errors.staff_id} 
                    options={staffOptions} 
                    required 
                    placeholder="Select Staff Member" 
                />

                <FormInput 
                    label="Shift" 
                    type="select" 
                    value={data.shift_id} 
                    onChange={handleChange('shift_id')} 
                    error={errors.shift_id} 
                    options={shiftOptions} 
                    required 
                    placeholder="Select Shift" 
                />

                <FormInput 
                    label="Shift Date" 
                    type="date" 
                    value={data.shift_date} 
                    onChange={handleChange('shift_date')} 
                    error={errors.shift_date} 
                    required 
                />

                <FormInput 
                    label="Status" 
                    type="select" 
                    value={data.status} 
                    onChange={handleChange('status')} 
                    error={errors.status} 
                    options={[
                        { value: 'scheduled', label: 'Scheduled' },
                        { value: 'present', label: 'Present' },
                        { value: 'absent', label: 'Absent' },
                        { value: 'leave', label: 'Leave' },
                    ]} 
                    required 
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Assign'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}