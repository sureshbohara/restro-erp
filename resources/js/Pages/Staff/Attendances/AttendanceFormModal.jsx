import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { CheckCircle, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

import { ATTENDANCE_STATUS_OPTIONS } from '@/Utils/options.js';
import { formatDate, formatTime } from '@/Utils/date.js'; 

export default function AttendanceFormModal({ isOpen, onClose, attendance = null, staffOptions = [] }) {
    const isEdit = !!attendance;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        staff_id: '',
        attendance_date: '',
        check_in: '',
        check_out: '',
        total_hours: '',
        status: 'present',
        remarks: '',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (attendance) {
                setData({
                    staff_id: attendance.staff_id?.toString() || '',
                    attendance_date: formatDate(attendance.attendance_date) || '',
                    check_in: formatTime(attendance.check_in) || '',
                    check_out: formatTime(attendance.check_out) || '',
                    total_hours: attendance.total_hours?.toString() || '',
                    status: attendance.status || 'present',
                    remarks: attendance.remarks || '',
                });
            } else {
                reset();
            }
        }
    }, [isOpen, attendance]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? e.target.value : e;
        setData(field, value);

        if (field === 'check_in' || field === 'check_out') {
            const newCheckIn = field === 'check_in' ? value : data.check_in;
            const newCheckOut = field === 'check_out' ? value : data.check_out;

            if (newCheckIn && newCheckOut) {
                const dateIn = new Date(`1970-01-01T${newCheckIn}:00`);
                const dateOut = new Date(`1970-01-01T${newCheckOut}:00`);

                let diffMs = dateOut - dateIn;
                if (diffMs < 0) {
                    diffMs += 24 * 60 * 60 * 1000; 
                }
                const diffHours = (diffMs / (1000 * 60 * 60)).toFixed(1);
                setData('total_hours', diffHours);
            }
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit 
            ? route('staff.attendances.update', attendance.id) 
            : route('staff.attendances.store');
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Attendance' : 'Manual Attendance Entry'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">
                        Record attendance for a staff member.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        label="Attendance Date" 
                        type="date" 
                        value={data.attendance_date} 
                        onChange={handleChange('attendance_date')} 
                        error={errors.attendance_date} 
                        required 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Check In" 
                        type="time" 
                        value={data.check_in} 
                        onChange={handleChange('check_in')} 
                        error={errors.check_in} 
                    />
                    <FormInput 
                        label="Check Out" 
                        type="time" 
                        value={data.check_out} 
                        onChange={handleChange('check_out')} 
                        error={errors.check_out} 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Total Hours" 
                        type="number" 
                        step="0.1"
                        value={data.total_hours} 
                        onChange={handleChange('total_hours')} 
                        error={errors.total_hours} 
                        placeholder="Auto-calculated" 
                    />
                    <FormInput 
                        label="Status" 
                        type="select" 
                        value={data.status} 
                        onChange={handleChange('status')} 
                        error={errors.status} 
                        options={ATTENDANCE_STATUS_OPTIONS} 
                        required 
                    />
                </div>

                <FormInput 
                    label="Remarks" 
                    type="textarea" 
                    value={data.remarks} 
                    onChange={handleChange('remarks')} 
                    error={errors.remarks} 
                    placeholder="Optional notes..." 
                    rows={2}
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Record'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}