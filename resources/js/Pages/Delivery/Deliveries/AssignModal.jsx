import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, Truck, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function AssignModal({ isOpen, onClose, delivery = null, riders = [] }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        rider_id: '',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            reset();
        }
    }, [isOpen, delivery]);

    const submit = (e) => {
        e.preventDefault();
        post(route('delivery.deliveries.assign', delivery.id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    if (!delivery) return null;

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Assign Rider" size="md">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-3">
                        <Truck className="w-5 h-5 text-blue-600" />
                        <p className="text-sm text-blue-700 dark:text-blue-300">
                            Assign a rider to Order #{delivery.order_id}
                        </p>
                    </div>
                    <button type="button" onClick={onClose} className="text-gray-500">
                        <X className="w-5 h-5" />
                    </button>
                </div>
                <FormInput
                    label="Select Rider"
                    type="select"
                    value={data.rider_id}
                    onChange={(v) => setData('rider_id', v)}
                    error={errors.rider_id}
                    required
                    options={[
                        { value: '', label: '— Choose Rider —' },
                        ...riders.map((r) => ({
                            value: r.id,
                            label: `${r.name} (${r.status})`,
                        })),
                    ]}
                />
                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> Assign
                    </Button>
                </div>
            </form>
        </Modal>
    );
}