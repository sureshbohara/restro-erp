import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function BankAccountModal({ isOpen, onClose, bankAccount = null, accounts = [] }) {
    const isEdit = !!bankAccount;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        account_id: bankAccount?.account_id || '',
        bank_name: bankAccount?.bank_name || '',
        account_number: bankAccount?.account_number || '',
        branch_name: bankAccount?.branch_name || '',
        account_holder_name: bankAccount?.account_holder_name || '',
        swift_code: bankAccount?.swift_code || '',
        is_active: bankAccount?.is_active ?? true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (bankAccount) {
                setData({
                    account_id: bankAccount.account_id || '',
                    bank_name: bankAccount.bank_name || '',
                    account_number: bankAccount.account_number || '',
                    branch_name: bankAccount.branch_name || '',
                    account_holder_name: bankAccount.account_holder_name || '',
                    swift_code: bankAccount.swift_code || '',
                    is_active: bankAccount.is_active ?? true,
                });
            } else {
                reset();
                setData('is_active', true);
            }
        }
    }, [isOpen, bankAccount]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('accounting.bank-accounts.update', bankAccount.id)
            : route('accounting.bank-accounts.store');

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
            title={isEdit ? 'Edit Bank Account' : 'Add Bank Account'}
            size="lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            GL Account *
                        </label>
                        <select
                            value={data.account_id}
                            onChange={(e) => setData('account_id', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            <option value="">Select Account</option>
                            {accounts.map((a) => (
                                <option key={a.value} value={a.value}>
                                    {a.label}
                                </option>
                            ))}
                        </select>
                        {errors.account_id && (
                            <p className="text-red-500 text-xs mt-1">{errors.account_id}</p>
                        )}
                    </div>

                    <FormInput
                        label="Bank Name"
                        value={data.bank_name}
                        onChange={(v) => setData('bank_name', v)}
                        error={errors.bank_name}
                        required
                        placeholder="e.g., Nabil Bank"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Account Number"
                        value={data.account_number}
                        onChange={(v) => setData('account_number', v)}
                        error={errors.account_number}
                        required
                        placeholder="e.g., 0123456789"
                    />

                    <FormInput
                        label="Branch Name"
                        value={data.branch_name}
                        onChange={(v) => setData('branch_name', v)}
                        error={errors.branch_name}
                        placeholder="e.g., Kathmandu Branch"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Account Holder Name"
                        value={data.account_holder_name}
                        onChange={(v) => setData('account_holder_name', v)}
                        error={errors.account_holder_name}
                        required
                        placeholder="e.g., ABC Company Pvt Ltd"
                    />

                    <FormInput
                        label="SWIFT Code"
                        value={data.swift_code}
                        onChange={(v) => setData('swift_code', v)}
                        error={errors.swift_code}
                        placeholder="e.g., NBLNPKAXXX"
                    />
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