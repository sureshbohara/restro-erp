import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';

import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function CustomerModal({
    isOpen,
    onClose,
    customer = null,
    tiers = [],
}) {
    const isEdit = !!customer;

    const {
        data,
        setData,
        post,
        put,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        code: '',
        name: '',
        phone: '',
        email: '',
        dob: '',
        anniversary: '',
        address: '',
        gender: '',
        membership_tier_id: '',
        notes: '',
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();

            if (customer) {
                setData({
                    code: customer.code || '',
                    name: customer.name || '',
                    phone: customer.phone || '',
                    email: customer.email || '',
                    dob: customer.dob ? String(customer.dob).split('T')[0] : '',
                    anniversary: customer.anniversary ? String(customer.anniversary).split('T')[0] : '',
                    address: customer.address || '',
                    gender: customer.gender || '',
                    membership_tier_id: customer.membership_tier_id || '',
                    notes: customer.notes || customer.preferences || '',
                    is_active: customer.is_active ?? true,
                });
            } else {
                reset();
                setData('is_active', true);
            }
        }
    }, [isOpen, customer]);

    const submit = (e) => {
        e.preventDefault();

        const method = isEdit ? put : post;

        const url = isEdit
            ? route('crm.customers.update', customer.id)
            : route('crm.customers.store');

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
            title={isEdit ? 'Edit Customer' : 'Add Customer'}
            size="lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Customer Code"
                        value={data.code}
                        onChange={(v) => setData('code', v)}
                        error={errors.code}
                        placeholder="Auto-generated if empty"
                    />

                    <FormInput
                        label="Full Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        placeholder="Enter customer's full name"
                        required
                    />

                    <FormInput
                        label="Phone Number"
                        value={data.phone}
                        onChange={(v) => setData('phone', v)}
                        error={errors.phone}
                        placeholder="Enter phone number"
                        required
                    />

                    <FormInput
                        label="Email Address"
                        type="email"
                        value={data.email}
                        onChange={(v) => setData('email', v)}
                        error={errors.email}
                        placeholder="Enter email address"
                    />

                    <FormInput
                        label="Date of Birth"
                        type="date"
                        value={data.dob}
                        onChange={(v) => setData('dob', v)}
                        error={errors.dob}
                    />

                    <FormInput
                        label="Anniversary"
                        type="date"
                        value={data.anniversary}
                        onChange={(v) => setData('anniversary', v)}
                        error={errors.anniversary}
                    />

                    <FormInput
                        label="Gender"
                        type="select"
                        value={data.gender}
                        onChange={(v) => setData('gender', v)}
                        error={errors.gender}
                        options={[
                            { value: '', label: '— Select Gender —' },
                            { value: 'male', label: 'Male' },
                            { value: 'female', label: 'Female' },
                            { value: 'other', label: 'Other' },
                        ]}
                    />

                    <FormInput
                        label="Membership Tier"
                        type="select"
                        value={data.membership_tier_id}
                        onChange={(v) => setData('membership_tier_id', v)}
                        error={errors.membership_tier_id}
                        options={[
                            { value: '', label: '— None —' },
                            ...tiers.map((tier) => ({
                                value: tier.id,
                                label: tier.name,
                            })),
                        ]}
                    />

                    <FormInput
                        label="Address"
                        type="text"
                        value={data.address}
                        onChange={(v) => setData('address', v)}
                        error={errors.address}
                        placeholder="Enter customer address"
                    />

                    <FormInput
                        label="Notes / Preferences"
                        type="text"
                        value={data.notes}
                        onChange={(v) => setData('notes', v)}
                        error={errors.notes}
                        placeholder="Enter notes or preferences"
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={onClose}
                        disabled={processing}
                    >
                        Cancel
                    </Button>

                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}