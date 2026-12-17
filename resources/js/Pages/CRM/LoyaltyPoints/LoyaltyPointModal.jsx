import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, TrendingUp, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function LoyaltyPointModal({ isOpen, onClose, customers = [] }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        customer_id: '',
        type: 'earned',
        points: '',
        remarks: '',
    });

    useEffect(() => {
        if (isOpen) { clearErrors(); reset(); }
    }, [isOpen]);

    const submit = (e) => {
        e.preventDefault();
        post(route('crm.loyalty-points.store'), { preserveScroll: true, onSuccess: () => { reset(); onClose(); } });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add / Adjust Loyalty Points" size="md">
            <form onSubmit={submit} className="space-y-4">
                
                <div className="grid grid-cols-1 gap-4">
                    <FormInput label="Customer" type="select" value={data.customer_id} onChange={(v) => setData('customer_id', v)} error={errors.customer_id} required options={[{ value: '', label: '— Select Customer —' }, ...customers.map(c => ({ value: c.id, label: `${c.name} (${c.phone})` }))]} />
                    <FormInput label="Transaction Type" type="select" value={data.type} onChange={(v) => setData('type', v)} error={errors.type} required options={[{ value: 'earned', label: 'Earned (Add Points)' }, { value: 'redeemed', label: 'Redeemed (Deduct Points)' }, { value: 'adjusted', label: 'Manual Adjustment' }]} />
                    <FormInput label="Points" type="number" step="1" min="1" value={data.points} onChange={(v) => setData('points', v)} error={errors.points} required placeholder="e.g., 100" />
                    <FormInput label="Remarks" type="textarea" value={data.remarks} onChange={(v) => setData('remarks', v)} error={errors.remarks} rows={2} placeholder="e.g., Manual correction, Bonus points" />
                </div>
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing}><Save className="w-4 h-4 mr-1.5" /> Process Points</Button>
                </div>
            </form>
        </Modal>
    );
}