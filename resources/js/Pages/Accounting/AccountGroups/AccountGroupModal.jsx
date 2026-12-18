import React, { useEffect, useState } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function AccountGroupModal({ isOpen, onClose, group = null, types = [] }) {
    const isEdit = !!group;
    const [parentGroups, setParentGroups] = useState([]);

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: group?.name || '',
        code: group?.code || '',
        type: group?.type || 'asset',
        parent_id: group?.parent_id || '',
        is_active: group?.is_active ?? true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (group) {
                setData({
                    name: group.name || '',
                    code: group.code || '',
                    type: group.type || 'asset',
                    parent_id: group.parent_id || '',
                    is_active: group.is_active ?? true,
                });
            } else {
                reset();
                setData('type', 'asset');
                setData('is_active', true);
            }

            // Fetch parent groups (exclude current group if editing)
            fetch(route('accounting.account-groups.index') + '?is_active=1&per_page=100')
                .then((res) => res.json())
                .then((data) => {
                    const groups = data.props?.groups?.data || [];
                    setParentGroups(
                        groups
                            .filter((g) => g.id !== group?.id)
                            .map((g) => ({ value: g.id, label: `${g.name} (${g.type})` }))
                    );
                });
        }
    }, [isOpen, group]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('accounting.account-groups.update', group.id)
            : route('accounting.account-groups.store');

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
            title={isEdit ? 'Edit Account Group' : 'Add Account Group'}
            size="md"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Group Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        required
                        placeholder="e.g., Current Assets"
                    />
                    <FormInput
                        label="Code"
                        value={data.code}
                        onChange={(v) => setData('code', v)}
                        error={errors.code}
                        required
                        placeholder="e.g., 1000"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Type *
                        </label>
                        <select
                            value={data.type}
                            onChange={(e) => setData('type', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            {types.map((t) => (
                                <option key={t.value} value={t.value}>
                                    {t.label}
                                </option>
                            ))}
                        </select>
                        {errors.type && <p className="text-red-500 text-xs mt-1">{errors.type}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Parent Group
                        </label>
                        <select
                            value={data.parent_id}
                            onChange={(e) => setData('parent_id', e.target.value)}
                            className="inputClass w-full"
                        >
                            <option value="">None (Top Level)</option>
                            {parentGroups.map((p) => (
                                <option key={p.value} value={p.value}>
                                    {p.label}
                                </option>
                            ))}
                        </select>
                        {errors.parent_id && (
                            <p className="text-red-500 text-xs mt-1">{errors.parent_id}</p>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        id="is_active"
                        checked={data.is_active}
                        onChange={(e) => setData('is_active', e.target.checked)}
                        className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500"
                    />
                    <label htmlFor="is_active" className="text-sm text-gray-700 dark:text-gray-300">
                        Active
                    </label>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}