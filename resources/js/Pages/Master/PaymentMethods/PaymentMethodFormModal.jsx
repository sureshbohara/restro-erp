import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { CreditCard, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function PaymentMethodFormModal({ isOpen, onClose, paymentMethod = null }) {
    const isEdit = !!paymentMethod;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '', name: '', requires_reference: false, is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (paymentMethod) {
                setData({ code: paymentMethod.code || '', name: paymentMethod.name || '', requires_reference: paymentMethod.requires_reference ?? false, is_active: paymentMethod.is_active ?? true });
            } else { reset(); }
        }
    }, [isOpen, paymentMethod]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.payment-methods.update', paymentMethod.id) : route('master.payment-methods.store');
        const method = isEdit ? put : post;
        method(url, { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Payment Method' : 'Add Payment Method'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <CreditCard className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">Add payment methods like Cash, Card, Fonepay, etc.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Code" value={data.code} onChange={(v) => setData('code', v.toLowerCase())} error={errors.code} required placeholder="e.g., cash" />
                    <FormInput label="Name" value={data.name} onChange={(v) => setData('name', v)} error={errors.name} required placeholder="e.g., Cash" />
                </div>

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Requires Reference</span>
                        <p className="text-xs text-gray-500 dark:text-gray-400">For digital payments (transaction ID)</p>
                    </div>
                    <input type="checkbox" checked={data.requires_reference} onChange={(e) => setData('requires_reference', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                </label>

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}><Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}</Button>
                </div>
            </form>
        </Modal>
    );
}