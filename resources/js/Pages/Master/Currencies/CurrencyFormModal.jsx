import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { DollarSign, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function CurrencyFormModal({ isOpen, onClose, currency = null }) {
    const isEdit = !!currency;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        code: '',
        name: '',
        symbol: '',
        exchange_rate: '1',
        is_base: false,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (currency) {
                setData({
                    code: currency.code || '',
                    name: currency.name || '',
                    symbol: currency.symbol || '',
                    exchange_rate: currency.exchange_rate || '1',
                    is_base: currency.is_base ?? false,
                });
            } else {
                reset();
            }
        }
    }, [isOpen, currency]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit
            ? route('master.currencies.update', currency.id)
            : route('master.currencies.store');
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
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Currency' : 'Add Currency'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <DollarSign className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">
                        Add currencies for multi-currency transactions.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Code"
                        value={data.code}
                        onChange={(v) => setData('code', v.toUpperCase())}
                        error={errors.code}
                        required
                        placeholder="e.g., USD"
                    />
                    <FormInput
                        label="Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        required
                        placeholder="e.g., US Dollar"
                    />

                </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Symbol"
                        value={data.symbol}
                        onChange={(v) => setData('symbol', v)}
                        error={errors.symbol}
                        required
                        placeholder="e.g., $"
                    />
             

                <FormInput
                    label="Exchange Rate"
                    type="number"
                    value={data.exchange_rate}
                    onChange={(v) => setData('exchange_rate', v)}
                    error={errors.exchange_rate}
                    required
                    placeholder="1.000000"
                />
               </div>

               
                <label className="flex items-center justify-between cursor-pointer p-3 rounded-lg border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800">
                    <div>
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Set as Base Currency</span>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Only one currency can be the base currency</p>
                    </div>
                    <input
                        type="checkbox"
                        checked={data.is_base}
                        onChange={(e) => setData('is_base', e.target.checked)}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                </label>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {isEdit ? 'Update Currency' : 'Create Currency'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}