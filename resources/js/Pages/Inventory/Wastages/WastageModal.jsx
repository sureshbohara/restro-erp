import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, AlertTriangle } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function WastageModal({ isOpen, onClose, wastage = null, items = [], stores = [] }) {
    const isEdit = !!wastage;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        branch_id: 1,
        store_id: wastage?.store_id || '',
        item_id: wastage?.item_id || '',
        quantity: wastage?.quantity || '',
        type: wastage?.type || 'wastage',
        reason: wastage?.reason || '',
        wastage_date: wastage?.wastage_date || new Date().toISOString().split('T')[0],
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (wastage) {
                setData({
                    branch_id: wastage.branch_id || 1,
                    store_id: wastage.store_id || '',
                    item_id: wastage.item_id || '',
                    quantity: wastage.quantity || '',
                    type: wastage.type || 'wastage',
                    reason: wastage.reason || '',
                    wastage_date: wastage.wastage_date || new Date().toISOString().split('T')[0],
                });
            } else {
                reset();
                setData('branch_id', 1);
                setData('type', 'wastage');
                setData('wastage_date', new Date().toISOString().split('T')[0]);
            }
        }
    }, [isOpen, wastage]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('inventory.wastages.update', wastage.id) : route('inventory.wastages.store');
        method(url, {
            preserveScroll: true,
            onSuccess: () => { reset(); onClose(); },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Wastage' : 'Record Wastage'} size="lg">
            <form onSubmit={submit} className="space-y-4">

                <div className="grid grid-cols-1 gap-4">

                  <div className="grid grid-cols-2 gap-4">
                    <FormInput
                        label="Store"
                        type="select"
                        value={data.store_id}
                        onChange={(v) => setData('store_id',

                         v)}
                        error={errors.store_id}
                        required
                        options={[{ value: '', label: '— Select Store —' }, ...stores.map((s) => ({ value: s.id, label: s.name }))]}
                    />
                    <FormInput
                        label="Item"
                        type="select"
                        value={data.item_id}
                        onChange={(v) => setData('item_id', v)}
                        error={errors.item_id}
                        required
                        options={[{ value: '', label: '— Select Item —' }, ...items.map((i) => ({ value: i.id, label: `${i.name} (${i.sku})` }))]}
                    />

                  </div>
                  
                    <div className="grid grid-cols-2 gap-4">
                        <FormInput
                            label="Quantity"
                            type="number"
                            step="0.001"
                            min="0.001"
                            value={data.quantity}
                            onChange={(v) => setData('quantity', v)}
                            error={errors.quantity}
                            required
                            placeholder="0.000"
                        />
                        <FormInput
                            label="Wastage Date"
                            type="date"
                            value={data.wastage_date}
                            onChange={(v) => setData('wastage_date', v)}
                            error={errors.wastage_date}
                            required
                        />
                    </div>
                    <FormInput
                        label="Type"
                        type="select"
                        value={data.type}
                        onChange={(v) => setData('type', v)}
                        error={errors.type}
                        options={[
                            { value: 'wastage', label: 'Wastage' },
                            { value: 'damage', label: 'Damage' },
                            { value: 'expired', label: 'Expired' },
                        ]}
                    />
                    <FormInput
                        label="Reason"
                        type="textarea"
                        value={data.reason}
                        onChange={(v) => setData('reason', v)}
                        error={errors.reason}
                        rows={3}
                        placeholder="e.g., Spoiled due to power outage, damaged during handling, etc."
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Record'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}