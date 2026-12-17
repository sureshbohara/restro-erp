import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Hash, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function NumberSequenceFormModal({ isOpen, onClose, sequence = null }) {
    const isEdit = !!sequence;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        prefix: '',
        suffix: '',
        next_number: '1',
        padding: '4',
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (sequence) {
                setData({
                    name: sequence.name || '',
                    prefix: sequence.prefix || '',
                    suffix: sequence.suffix || '',
                    next_number: sequence.next_number || '1',
                    padding: sequence.padding || '4',
                    is_active: sequence.is_active ?? true,
                });
            } else {
                reset();
            }
        }
    }, [isOpen, sequence]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('master.number-sequences.update', sequence.id)
            : route('master.number-sequences.store');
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Sequence' : 'Add Sequence'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <Hash className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">
                        Configure auto-generated number sequences for documents.
                    </p>
                </div>

                <FormInput
                    label="Sequence Name"
                    value={data.name}
                    onChange={(v) => setData('name', v)}
                    error={errors.name}
                    required
                    placeholder="e.g., Invoice Number"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="Prefix"
                        value={data.prefix}
                        onChange={(v) => setData('prefix', v.toUpperCase())}
                        error={errors.prefix}
                        placeholder="e.g., INV-"
                    />
                    <FormInput
                        label="Next Number"
                        type="number"
                        value={data.next_number}
                        onChange={(v) => setData('next_number', v)}
                        error={errors.next_number}
                        required
                        placeholder="1"
                    />
                    <FormInput
                        label="Padding"
                        type="number"
                        value={data.padding}
                        onChange={(v) => setData('padding', v)}
                        error={errors.padding}
                        required
                        placeholder="4"
                    />
                </div>

                <FormInput
                    label="Suffix"
                    value={data.suffix}
                    onChange={(v) => setData('suffix', v.toUpperCase())}
                    error={errors.suffix}
                    placeholder="e.g., -2026"
                />

                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Active</span>
                    <input
                        type="checkbox"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update Sequence' : 'Create Sequence'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}