import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Store, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function SupplierFormModal({ isOpen, onClose, supplier = null }) {
    const isEdit = !!supplier;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        pan_vat_no: '',
        contact_person: '',
        phone: '',
        email: '',
        address: '',
        bank_name: '',
        bank_account: '',
        status: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();

            if (supplier) {
                setData({
                    name: supplier.name || '',
                    code: supplier.code || '',
                    pan_vat_no: supplier.pan_vat_no || '',
                    contact_person: supplier.contact_person || '',
                    phone: supplier.phone || '',
                    email: supplier.email || '',
                    address: supplier.address || '',
                    bank_name: supplier.bank_name || '',
                    bank_account: supplier.bank_account || '',
                    status: Boolean(supplier.status),
                });
            } else {
                reset();
                setData('status', true);
            }
        }
    }, [isOpen, supplier]);

    const submit = (e) => {
        e.preventDefault();

        const url = isEdit
            ? route('purchase.suppliers.update', supplier.id)
            : route('purchase.suppliers.store');

        const method = isEdit ? put : post;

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
            title={isEdit ? 'Edit Supplier' : 'Add Supplier'}
            size="lg"
        >
            <form onSubmit={submit} className="space-y-4">
               

       
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Supplier Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        required
                        placeholder="e.g., ABC Trading Pvt. Ltd."
                    />

                    <FormInput
                        label="Supplier Code"
                        value={data.code}
                        onChange={(v) => setData('code', v)}
                        error={errors.code}
                        placeholder="e.g., SUP-001"
                    />

                    <FormInput
                        label="PAN/VAT Number"
                        value={data.pan_vat_no}
                        onChange={(v) => setData('pan_vat_no', v)}
                        error={errors.pan_vat_no}
                        placeholder="e.g., 301234567"
                    />

                    <FormInput
                        label="Contact Person"
                        value={data.contact_person}
                        onChange={(v) => setData('contact_person', v)}
                        error={errors.contact_person}
                        placeholder="e.g., Ram Bahadur"
                    />

                    <FormInput
                        label="Phone Number"
                        value={data.phone}
                        onChange={(v) => setData('phone', v)}
                        error={errors.phone}
                        placeholder="e.g., 9801234567"
                    />

                    <FormInput
                        label="Email Address"
                        type="email"
                        value={data.email}
                        onChange={(v) => setData('email', v)}
                        error={errors.email}
                        placeholder="e.g., info@abctrading.com"
                    />
                </div>

          
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Bank Name"
                        value={data.bank_name}
                        onChange={(v) => setData('bank_name', v)}
                        error={errors.bank_name}
                        placeholder="e.g., Nabil Bank"
                    />

                    <FormInput
                        label="Bank Account Number"
                        value={data.bank_account}
                        onChange={(v) => setData('bank_account', v)}
                        error={errors.bank_account}
                        placeholder="e.g., 0123456789012345"
                    />
                </div>

        
                <FormInput
                    label="Address"
                    type="text"
                    value={data.address}
                    onChange={(v) => setData('address', v)}
                    error={errors.address}
                    placeholder="Full address..."
                />

          
          

          
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={processing}
                    >
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}