import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, Wallet, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function WalletTransactionModal({ isOpen, onClose, customers = [] }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        customer_id: '', type: 'credit', amount: '', remarks: '',
    });

    useEffect(() => { if (isOpen) { clearErrors(); reset(); } }, [isOpen]);

    const submit = (e) => {
        e.preventDefault();
        post(route('crm.wallet-transactions.store'), { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="New Wallet Transaction" size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4">
                    <FormInput label="Customer" type="select" value={data.customer_id} onChange={(v) => setData('customer_id', v)} error={errors.customer_id} required options={[{ value: '', label: '— Select Customer —' }, ...customers.map(c => ({ value: c.id, label: `${c.name} (${c.phone})` }))]} />
                    <FormInput label="Transaction Type" type="select" value={data.type} onChange={(v) => setData('type', v)} error={errors.type} required options={[{ value: 'credit', label: 'Credit (Add Money)' }, { value: 'debit', label: 'Debit (Deduct Money)' }]} />
                    <FormInput label="Amount (Rs.)" type="number" step="0.01" min="0.01" value={data.amount} onChange={(v) => setData('amount', v)} error={errors.amount} required />
                    <FormInput label="Remarks" type="textarea" value={data.remarks} onChange={(v) => setData('remarks', v)} error={errors.remarks} rows={2} placeholder="e.g., Cash deposit, Order payment" />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing}><Save className="w-4 h-4 mr-1.5" /> Process Transaction</Button>
                </div>
            </form>
        </Modal>
    );
}