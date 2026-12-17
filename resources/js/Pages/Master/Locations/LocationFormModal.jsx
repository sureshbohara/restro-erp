import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Building2, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function BranchFormModal({ isOpen, onClose, branch = null, types = [] }) {
    const isEdit = !!branch;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '', 
        code: '', 
        type: 'branch', 
        phone: '', 
        email: '', 
        vat_percent: 13, 
        service_charge_percent: 0, 
        status: 'active'
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (branch) {
                console.log("🔍 Edit Mode: Branch Data Received:", branch); 
                setData({ 
                    name: branch.name || '', 
                    code: branch.code || '', 
                    type: branch.type || 'branch', 
                    phone: branch.phone || '', 
                    email: branch.email || '',
                    vat_percent: branch.vat_percent || 13,
                    service_charge_percent: branch.service_charge_percent || 0,
                    status: branch.status || 'active'
                });
            } else { 
                console.log("🔍 Create Mode: Form Reset"); 
                reset(); 
            }
        }
    }, [isOpen, branch]);

    const handleChange = (field) => (e) => {
        const value = e && e.target ? e.target.value : e;
        setData(field, value);
    };

    const submit = (e) => {
        e.preventDefault();
        
        console.log("🚀 Submitting Data:", data); 
        
        if (isEdit && !branch?.id) {
            console.error("❌ ERROR: branch.id is missing!");
            alert("System Error: Branch ID is missing. Please refresh and try again.");
            return;
        }

        const url = isEdit 
            ? route('branch.branches.update', branch.id) 
            : route('branch.branches.store');
            
        const method = isEdit ? put : post; 
        
        console.log("🎯 Sending to URL:", url, "via method:", isEdit ? 'PUT' : 'POST');

        method(url, data, { 
            preserveScroll: true, 
            onSuccess: () => { 
                console.log("✅ SUCCESS! Backend accepted data. Closing modal..."); // Debug log
                reset(); 
                onClose(); // यहीँबाट modal बन्द हुन्छ
            },
            onError: (validationErrors) => {
                console.error("🚨 VALIDATION FAILED! Modal will stay open. Errors:", validationErrors); // Debug log
                // Modal बन्द हुँदैन किनकि error छ, user ले error देख्नुपर्छ
            }
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Branch' : 'Add New Branch'} size="lg">
            <form onSubmit={submit} className="space-y-4">

                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">Configure branch details, tax rates, and service charges.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Branch Name" 
                        value={data.name} 
                        onChange={handleChange('name')} 
                        error={errors.name} 
                        required 
                        placeholder="e.g., Kathmandu Main" 
                    />
                    <FormInput 
                        label="Branch Code" 
                        value={data.code} 
                        onChange={(e) => setData('code', (e && e.target ? e.target.value : e).toUpperCase())} 
                        error={errors.code} 
                        required 
                        placeholder="e.g., KTM-01" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput 
                        label="Phone" 
                        value={data.phone} 
                        onChange={handleChange('phone')} 
                        error={errors.phone} 
                        placeholder="+977-..." 
                    />
                    <FormInput 
                        label="Email" 
                        type="email" 
                        value={data.email} 
                        onChange={handleChange('email')} 
                        error={errors.email} 
                        placeholder="branch@example.com" 
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput 
                        label="Type" 
                        type="select" 
                        value={data.type} 
                        onChange={handleChange('type')} 
                        error={errors.type} 
                        options={types} 
                        required 
                    />
                    <FormInput 
                        label="VAT Percent (%)" 
                        type="number" 
                        value={data.vat_percent} 
                        onChange={handleChange('vat_percent')} 
                        error={errors.vat_percent} 
                        placeholder="13" 
                    />
                    <FormInput 
                        label="Service Charge (%)" 
                        type="number" 
                        value={data.service_charge_percent} 
                        onChange={handleChange('service_charge_percent')} 
                        error={errors.service_charge_percent} 
                        placeholder="10" 
                    />
                </div>

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active Status</span>
                    <select 
                        value={data.status} 
                        onChange={handleChange('status')} 
                        className="w-32 rounded-md border-gray-300 dark:border-slate-600 dark:bg-slate-800 text-sm focus:ring-emerald-500 focus:border-emerald-500"
                    >
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update Branch' : 'Create Branch'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}