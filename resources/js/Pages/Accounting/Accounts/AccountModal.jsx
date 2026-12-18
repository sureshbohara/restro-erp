import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function AccountModal({ isOpen, onClose, account = null, groups = [] }) {
    const isEdit = !!account;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        account_group_id: account?.account_group_id || '',
        name: account?.name || '',
        code: account?.code || '',
        opening_balance: account?.opening_balance || 0,
        is_active: account?.is_active ?? true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (account) {
                setData({
                    account_group_id: account.account_group_id || '',
                    name: account.name || '',
                    code: account.code || '',
                    opening_balance: account.opening_balance || 0,
                    is_active: account.is_active ?? true,
                });
            } else {
                reset();
                setData('opening_balance', 0);
                setData('is_active', true);
            }
        }
    }, [isOpen, account]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('accounting.accounts.update', account.id)
            : route('accounting.accounts.store');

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
            title={isEdit ? 'Edit Account' : 'Add Account'}
            size="md"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Account Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        required
                        placeholder="e.g., Cash in Hand"
                    />
                    <FormInput
                        label="Code"
                        value={data.code}
                        onChange={(v) => setData('code', v)}
                        error={errors.code}
                        required
                        placeholder="e.g., 1001"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Account Group *
                    </label>
                    <select
                        value={data.account_group_id}
                        onChange={(e) => setData('account_group_id', e.target.value)}
                        className="inputClass w-full"
                        required
                    >
                        <option value="">Select Group</option>
                        {groups.map((g) => (
                            <option key={g.id} value={g.id}>
                                {g.name} ({g.type})
                            </option>
                        ))}
                    </select>
                    {errors.account_group_id && (
                        <p className="text-red-500 text-xs mt-1">{errors.account_group_id}</p>
                    )}
                </div>

                <FormInput
                    label="Opening Balance"
                    type="number"
                    step="0.01"
                    value={data.opening_balance}
                    onChange={(v) => setData('opening_balance', v)}
                    error={errors.opening_balance}
                />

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