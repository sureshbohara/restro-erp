import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Building2, Save, Settings } from 'lucide-react';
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
        status: 'active',
        receipt_footer: '',
        printer_ip: ''
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (branch) {
                setData({ 
                    name: branch.name || '', 
                    code: branch.code || '', 
                    type: branch.type || 'branch', 
                    phone: branch.phone || '', 
                    email: branch.email || '',
                    vat_percent: branch.vat_percent || 13,
                    service_charge_percent: branch.service_charge_percent || 0,
                    status: branch.status || 'active',
                    receipt_footer: branch.receipt_footer || '',
                    printer_ip: branch.printer_ip || ''
                });
            } else { 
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
        
        const url = isEdit 
            ? route('branch.branches.update', branch.id) 
            : route('branch.branches.store');
            
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
            onError: (validationErrors) => {
                console.error("❌ VALIDATION FAILED! Errors:", validationErrors);
            }
        };

        if (isEdit) {
            put(url, data, options);
        } else {
            post(url, data, options);
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Branch' : 'Add New Branch'} size="xl">
            <form onSubmit={submit} className="space-y-4">
              
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Branch Name" value={data.name} onChange={handleChange('name')} error={errors.name} required placeholder="e.g., Kathmandu Main" />
                    <FormInput label="Branch Code" value={data.code} onChange={(e) => setData('code', (e && e.target ? e.target.value : e).toUpperCase())} error={errors.code} required placeholder="e.g., KTM-01" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Phone" value={data.phone} onChange={handleChange('phone')} error={errors.phone} placeholder="+977-..." />
                    <FormInput label="Email" type="email" value={data.email} onChange={handleChange('email')} error={errors.email} placeholder="branch@example.com" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput label="Type" type="select" value={data.type} onChange={handleChange('type')} error={errors.type} options={types} required />
                    <FormInput label="VAT Percent (%)" type="number" value={data.vat_percent} onChange={handleChange('vat_percent')} error={errors.vat_percent} placeholder="13" />
                    <FormInput label="Service Charge (%)" type="number" value={data.service_charge_percent} onChange={handleChange('service_charge_percent')} error={errors.service_charge_percent} placeholder="10" />
                </div>

             

    
              

                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormInput 
                            label="Receipt Footer Message" 
                            type="text" 
                            value={data.receipt_footer} 
                            onChange={handleChange('receipt_footer')} 
                            error={errors.receipt_footer} 
                            placeholder="e.g., Thank you for visiting our Thamel Branch!" 
                        />

                        <FormInput 
                            label="Printer IP Address" 
                            value={data.printer_ip} 
                            onChange={handleChange('printer_ip')} 
                            error={errors.printer_ip} 
                            placeholder="e.g., 192.168.1.100" 
                        />
                    </div>
           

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