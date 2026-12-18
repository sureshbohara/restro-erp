import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ExpenseModal({ isOpen, onClose, expense = null, dropdownData = {}, branches = [] }) {
    const isEdit = !!expense;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        branch_id: expense?.branch_id || branches[0]?.value || '',
        financial_period_id: expense?.financial_period_id || dropdownData.financial_periods?.[0]?.value || '',
        expense_category_id: expense?.expense_category_id || '',
        account_id: expense?.account_id || '',
        expense_date: expense?.expense_date || new Date().toISOString().split('T')[0],
        amount: expense?.amount || '',
        payment_method_id: expense?.payment_method_id || '',
        description: expense?.description || '',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (expense) {
                setData({
                    branch_id: expense.branch_id || branches[0]?.value || '',
                    financial_period_id: expense.financial_period_id || '',
                    expense_category_id: expense.expense_category_id || '',
                    account_id: expense.account_id || '',
                    expense_date: expense.expense_date || '',
                    amount: expense.amount || '',
                    payment_method_id: expense.payment_method_id || '',
                    description: expense.description || '',
                });
            } else {
                reset();
                setData('branch_id', branches[0]?.value || '');
                setData('financial_period_id', dropdownData.financial_periods?.[0]?.value || '');
                setData('expense_date', new Date().toISOString().split('T')[0]);
            }
        }
    }, [isOpen, expense, branches, dropdownData]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('accounting.expenses.update', expense.id)
            : route('accounting.expenses.store');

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
            title={isEdit ? 'Edit Expense' : 'New Expense'}
            size="lg"
        >
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Branch *</label>
                        <select
                            value={data.branch_id}
                            onChange={(e) => setData('branch_id', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            {branches.map((b) => (
                                <option key={b.value} value={b.value}>{b.label}</option>
                            ))}
                        </select>
                        {errors.branch_id && <p className="text-red-500 text-xs mt-1">{errors.branch_id}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Financial Period *</label>
                        <select
                            value={data.financial_period_id}
                            onChange={(e) => setData('financial_period_id', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            {dropdownData.financial_periods?.map((p) => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                            ))}
                        </select>
                        {errors.financial_period_id && <p className="text-red-500 text-xs mt-1">{errors.financial_period_id}</p>}
                    </div>

                    <FormInput
                        label="Expense Date *"
                        type="date"
                        value={data.expense_date}
                        onChange={(v) => setData('expense_date', v)}
                        error={errors.expense_date}
                        required
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category *</label>
                        <select
                            value={data.expense_category_id}
                            onChange={(e) => setData('expense_category_id', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            <option value="">Select Category</option>
                            {dropdownData.categories?.map((c) => (
                                <option key={c.value} value={c.value}>{c.label}</option>
                            ))}
                        </select>
                        {errors.expense_category_id && <p className="text-red-500 text-xs mt-1">{errors.expense_category_id}</p>}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">GL Account (Expense) *</label>
                        <select
                            value={data.account_id}
                            onChange={(e) => setData('account_id', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            <option value="">Select Account</option>
                            {dropdownData.accounts?.map((a) => (
                                <option key={a.value} value={a.value}>{a.label}</option>
                            ))}
                        </select>
                        {errors.account_id && <p className="text-red-500 text-xs mt-1">{errors.account_id}</p>}
                    </div>

                    <FormInput
                        label="Amount (Rs.) *"
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={data.amount}
                        onChange={(v) => setData('amount', v)}
                        error={errors.amount}
                        required
                        placeholder="0.00"
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Payment Method</label>
                        <select
                            value={data.payment_method_id}
                            onChange={(e) => setData('payment_method_id', e.target.value)}
                            className="inputClass w-full"
                        >
                            <option value="">Select Payment Method (Optional)</option>
                            {dropdownData.payment_methods?.map((p) => (
                                <option key={p.value} value={p.value}>{p.label}</option>
                            ))}
                        </select>
                    </div>


                     <FormInput
                        label="Description"
                        type="text"
                        step="0.01"
                        min="0.01"
                        value={data.description}
                        onChange={(v) => setData('description', v)}
                        error={errors.description}
                        required
                        placeholder="Brief description of the expense"
                    />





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