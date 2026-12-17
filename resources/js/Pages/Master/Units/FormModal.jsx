import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Scale, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function UnitFormModal({ isOpen, onClose, unit = null }) {
    const isEdit = !!unit;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({ name: '', symbol: '', is_active: true });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (unit) {
                setData({ name: unit.name || '', symbol: unit.symbol || '', is_active: unit.is_active ?? true });
            } else { reset(); }
        }
    }, [isOpen, unit]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('master.units.update', unit.id) : route('master.units.store');
        const method = isEdit ? put : post;
        method(url, { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Unit' : 'Add Unit'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <Scale className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">Define measurement units for inventory and products.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput label="Unit Name" value={data.name} onChange={(v) => setData('name', v)} error={errors.name} required placeholder="e.g., Kilogram" />
                    <FormInput label="Symbol" value={data.symbol} onChange={(v) => setData('symbol', v.toUpperCase())} error={errors.symbol} required placeholder="e.g., KG" />
                </div>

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