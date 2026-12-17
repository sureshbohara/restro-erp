import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Users, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

import { GENDER_OPTIONS, STATUS_OPTIONS } from '@/Utils/options.js';
import { formatDate } from '@/Utils/date.js';

export default function StaffFormModal({ isOpen, onClose, staff = null, branches = [], designations = [] }) {
    const isEdit = !!staff;

  
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        branch_id: '',
        employee_code: '',
        name: '',
        phone: '',
        email: '',
        gender: '',
        address: '',
        designation: '',
        joining_date: '',
        resign_date: '',
        basic_salary: '',
        commission_percent: 0,
        status: 'active',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (staff) {
                setData({
                    branch_id: staff.branch_id?.toString() || '',
                    employee_code: staff.employee_code || '',
                    name: staff.name || '',
                    phone: staff.phone || '',
                    email: staff.email || '',
                    gender: staff.gender || '',
                    address: staff.address || '',
                    designation: staff.designation || '',
                    joining_date: formatDate(staff.joining_date) || '',
                    resign_date: formatDate(staff.resign_date) || '',
                    basic_salary: staff.basic_salary?.toString() || '',
                    commission_percent: staff.commission_percent || 0,
                    status: staff.status || 'active',
                });
            } else {
                reset();
            }
        }
    }, [isOpen, staff]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? e.target.value : e;
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();
        
        const url = isEdit 
            ? route('staff.staff.update', staff.id) 
            : route('staff.staff.store');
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Staff' : 'Add New Staff'} size="xl">
            <form onSubmit={submit} className="space-y-4">

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        label="Employee Code" 
                        value={data.employee_code} 
                        onChange={(e) => setData('employee_code', (e.target ? e.target.value : e).toUpperCase())} 
                        error={errors.employee_code} 
                        required 
                        placeholder="e.g., EMP-001" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Full Name" 
                        value={data.name} 
                        onChange={handleChange('name')} 
                        error={errors.name} 
                        required 
                        placeholder="e.g., Ram Bahadur Thapa" 
                    />
                    <FormInput 
                        label="Designation" 
                        type="select" 
                        value={data.designation} 
                        onChange={handleChange('designation')} 
                        error={errors.designation} 
                        options={designations} 
                        required 
                        placeholder="Select designation" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput 
                        label="Phone" 
                        value={data.phone} 
                        onChange={handleChange('phone')} 
                        error={errors.phone} 
                        placeholder="+977-98..." 
                    />
                    <FormInput 
                        label="Email" 
                        type="email" 
                        value={data.email} 
                        onChange={handleChange('email')} 
                        error={errors.email} 
                        placeholder="employee@example.com" 
                    />
                    <FormInput 
                        label="Gender" 
                        type="select" 
                        value={data.gender} 
                        onChange={handleChange('gender')} 
                        error={errors.gender} 
                        options={GENDER_OPTIONS} 
                        placeholder="Select gender" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput 
                        label="Address" 
                        type="text" 
                        value={data.address} 
                        onChange={handleChange('address')} 
                        error={errors.address} 
                        placeholder="Current address" 
                    />
                    <FormInput 
                        label="Joining Date" 
                        type="date" 
                        value={data.joining_date} 
                        onChange={handleChange('joining_date')} 
                        error={errors.joining_date} 
                        required 
                    />
                    <FormInput 
                        label="Resign Date (Optional)" 
                        type="date" 
                        value={data.resign_date} 
                        onChange={handleChange('resign_date')} 
                        error={errors.resign_date} 
                    />
                </div>

                <div className="border-t border-gray-200 dark:border-slate-700 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput 
                            label="Basic Salary (NPR)" 
                            type="number" 
                            value={data.basic_salary} 
                            onChange={handleChange('basic_salary')} 
                            error={errors.basic_salary} 
                            placeholder="25000" 
                        />
                        <FormInput 
                            label="Commission Percent (%)" 
                            type="number" 
                            value={data.commission_percent} 
                            onChange={handleChange('commission_percent')} 
                            error={errors.commission_percent} 
                            placeholder="0" 
                        />
                    </div>
                </div>

            

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update Staff' : 'Create Staff'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}