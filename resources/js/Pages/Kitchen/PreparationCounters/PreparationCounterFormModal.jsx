import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Layers, Save, Info } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function PreparationCounterFormModal({ isOpen, onClose, counter = null }) {
    const isEdit = !!counter;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        printer_ip: '',
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (counter) {
                setData({ name: counter.name || '', printer_ip: counter.printer_ip || '', is_active: counter.is_active ?? true });
            } else {
                reset();
            }
        }
    }, [isOpen, counter]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('kitchen.preparation-counters.update', counter.id) : route('kitchen.preparation-counters.store');
        const method = isEdit ? put : post;
        method(url, data, { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Counter' : 'Add Counter'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                     <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                        Define kitchen stations (e.g., Main Kitchen, Bar, Tandoor) where specific menu items will be routed for preparation.
                    </p>
                </div>

                <FormInput label="Counter Name" value={data.name} onChange={(v) => setData('name', v)} error={errors.name} required placeholder="e.g., Main Kitchen" />
                <FormInput label="Printer IP Address (Optional)" value={data.printer_ip} onChange={(v) => setData('printer_ip', v)} error={errors.printer_ip} placeholder="e.g., 192.168.1.100" />

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active (Receives Orders)</span>
                    <input type="checkbox" checked={data.is_active} onChange={(e) => setData('is_active', e.target.checked)} className="w-4 h-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}