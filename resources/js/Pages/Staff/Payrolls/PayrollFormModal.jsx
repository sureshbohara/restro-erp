import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Banknote, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function PayrollFormModal({ isOpen, onClose, payroll = null, staffOptions = [] }) {
    const isEdit = !!payroll;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        staff_id: '',
        month: '',
        basic_salary: '',
        allowances: 0,
        commission: 0,
        tips: 0,
        overtime_amount: 0,
        deductions: 0,
        net_salary: '',
        status: 'draft',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (payroll) {
                setData({
                    staff_id: payroll.staff_id?.toString() || '',
                    month: payroll.month || '',
                    basic_salary: payroll.basic_salary?.toString() || '',
                    allowances: payroll.allowances?.toString() || '0',
                    commission: payroll.commission?.toString() || '0',
                    tips: payroll.tips?.toString() || '0',
                    overtime_amount: payroll.overtime?.toString() || '0',
                    deductions: payroll.deductions?.toString() || '0',
                    net_salary: payroll.net_salary?.toString() || '',
                    status: payroll.status || 'draft',
                });
            } else {
                reset();
            }
        }
    }, [isOpen, payroll]);

    const handleChange = (field) => (e) => {
        let value = e && e.target ? e.target.value : e;
        if (['basic_salary', 'allowances', 'commission', 'tips', 'overtime_amount', 'deductions'].includes(field)) {
            const newData = { ...data, [field]: value };
            setData(newData);

            const basic = parseFloat(newData.basic_salary) || 0;
            const allowances = parseFloat(newData.allowances) || 0;
            const commission = parseFloat(newData.commission) || 0;
            const tips = parseFloat(newData.tips) || 0;
            const overtime = parseFloat(newData.overtime_amount) || 0;
            const deductions = parseFloat(newData.deductions) || 0;

            const net = (basic + allowances + commission + tips + overtime) - deductions;
            setData('net_salary', net >= 0 ? net.toFixed(2) : '0.00');
        } else {
            setData(field, value);
        }
    };

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('staff.payrolls.update', payroll.id) : route('staff.payrolls.store');
        const method = isEdit ? put : post;

        method(url, data, {
            preserveScroll: true,
            onSuccess: () => { reset(); onClose(); },
            onError: (validationErrors) => console.error("❌ Validation Errors:", validationErrors)
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Payroll' : 'Manual Payroll Entry'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Staff Member" type="select" value={data.staff_id} onChange={handleChange('staff_id')} error={errors.staff_id} options={staffOptions} required placeholder="Select Staff Member" />
                    <FormInput label="Month (YYYY-MM)" type="month" value={data.month} onChange={handleChange('month')} error={errors.month} required />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Basic Salary" type="number" step="0.01" value={data.basic_salary} onChange={handleChange('basic_salary')} error={errors.basic_salary} placeholder="25000" />
                    <FormInput label="Allowances" type="number" step="0.01" value={data.allowances} onChange={handleChange('allowances')} error={errors.allowances} placeholder="0" />
                    <FormInput label="Commission" type="number" step="0.01" value={data.commission} onChange={handleChange('commission')} error={errors.commission} placeholder="0" />
                    <FormInput label="Tips" type="number" step="0.01" value={data.tips} onChange={handleChange('tips')} error={errors.tips} placeholder="0" />
                    <FormInput label="Overtime" type="number" step="0.01" value={data.overtime_amount} onChange={handleChange('overtime_amount')} error={errors.overtime_amount} placeholder="0" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Deductions" type="number" step="0.01" value={data.deductions} onChange={handleChange('deductions')} error={errors.deductions} placeholder="0" />
                    <FormInput label="Net Salary" type="number" step="0.01" value={data.net_salary} onChange={handleChange('net_salary')} error={errors.net_salary} required placeholder="Auto-calculated" className="bg-gray-50 dark:bg-slate-900 font-bold text-emerald-600" />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}