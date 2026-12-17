import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, MapPin, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ZoneModal({ isOpen, onClose, zone = null }) {
    const isEdit = !!zone;
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: zone?.name || '',
        delivery_charge: zone?.delivery_charge || 0,
        min_order_amount: zone?.min_order_amount || 0,
        estimated_minutes: zone?.estimated_minutes || 30,
        is_active: zone?.is_active ?? true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (zone) {
                setData({
                    name: zone.name || '',
                    delivery_charge: zone.delivery_charge || 0,
                    min_order_amount: zone.min_order_amount || 0,
                    estimated_minutes: zone.estimated_minutes || 30,
                    is_active: zone.is_active ?? true,
                });
            } else {
                reset();
                setData('is_active', true);
            }
        }
    }, [isOpen, zone]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('delivery.zones.update', zone.id)
            : route('delivery.zones.store');
        method(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Zone' : 'Add Zone'} size="md">
            <form onSubmit={submit} className="space-y-4">
               
                <div className="grid grid-cols-1 gap-4">
                    <FormInput
                        label="Zone Name"
                        value={data.name}
                        onChange={(v) => setData('name', v)}
                        error={errors.name}
                        required
                        placeholder="e.g., Kathmandu Core"
                    />
                    <FormInput
                        label="Delivery Charge (Rs.)"
                        type="number"
                        step="0.01"
                        min="0"
                        value={data.delivery_charge}
                        onChange={(v) => setData('delivery_charge', v)}
                        error={errors.delivery_charge}
                        required
                    />
                    <FormInput
                        label="Minimum Order Amount (Rs.)"
                        type="number"
                        step="0.01"
                        min="0"
                        value={data.min_order_amount}
                        onChange={(v) => setData('min_order_amount', v)}
                        error={errors.min_order_amount}
                        required
                    />
                    <FormInput
                        label="Estimated Delivery Time (Minutes)"
                        type="number"
                        step="1"
                        min="1"
                        value={data.estimated_minutes}
                        onChange={(v) => setData('estimated_minutes', v)}
                        error={errors.estimated_minutes}
                        required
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