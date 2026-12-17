import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, Building2 } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function StoreModal({ isOpen, onClose, store = null }) {
    const isEdit = !!store;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        code: '',
        type: 'main',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (store) {
                setData({
                    name: store.name || '',
                    code: store.code || '',
                    type: store.type || 'main',
                });
            } else {
                reset();
                setData('type', 'main');
            }
        }
    }, [isOpen, store]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('inventory.stores.update', store.id) : route('inventory.stores.store');
        method(url, {
            preserveScroll: true,
            onSuccess: () => { reset(); onClose(); },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Store' : 'Add Store'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Building2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    <p className="text-sm text-emerald-700 dark:text-emerald-300">Configure store details for inventory management.</p>
                </div>

                <div className="grid grid-cols-1 gap-4">
                    <FormInput
                        label="Store Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        required
                        placeholder="e.g., Main Store"
                    />
                    <FormInput
                        label="Store Code"
                        value={data.code}
                        onChange={(v) => setData('code', v)}
                        error={errors.code}
                        required
                        placeholder="e.g., MAIN-01"
                    />
                    <FormInput
                        label="Type"
                        type="select"
                        value={data.type}
                        onChange={(v) => setData('type', v)}
                        error={errors.type}
                        required
                        options={[
                            { value: 'main', label: 'Main' },
                            { value: 'kitchen', label: 'Kitchen' },
                            { value: 'bar', label: 'Bar' },
                            { value: 'central', label: 'Central' },
                        ]}
                    />
                </div>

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