import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Percent, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function TaxRateFormModal({ isOpen, onClose, taxRate = null, types = [] }) {
    const isEdit = !!taxRate;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '', rate: '', type: 'vat', is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (taxRate) {
                setData({ name: taxRate.name || '', rate: taxRate.rate || '', type: taxRate.type || 'vat', is_active: taxRate.is_active ?? true });
            } else { reset(); }
        }
    }, [isOpen, taxRate]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.tax-rates.update', taxRate.id) : route('master.tax-rates.store');
        const method = isEdit ? put : post;
        method(url, { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Tax Rate' : 'Add Tax Rate'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <Percent className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">Configure VAT, service charges, or other tax rates.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Tax Rate Name" value={data.name} onChange={(v) => setData('name', v)} error={errors.name} required placeholder="e.g., VAT 13%" />
                    <FormInput label="Rate (%)" type="number" value={data.rate} onChange={(v) => setData('rate', v)} error={errors.rate} required placeholder="13" />
                </div>

                <FormInput label="Type" type="select" value={data.type} onChange={(v) => setData('type', v)} error={errors.type} options={types} required />

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500" />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}