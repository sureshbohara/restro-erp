import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import { CheckCircle, XCircle } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import Button from '@/Components/Shared/Button';

export default function OrderActionModal({ isOpen, onClose, order = null, actionType = 'accept' }) {
    const [processing, setProcessing] = useState(false);

    if (!order) return null;

    const handleAction = () => {
        setProcessing(true);
        const routeName = actionType === 'cancel'
            ? 'online.online-orders.cancel'
            : 'online.online-orders.accept';

        router.post(route(routeName, order.id), {}, {
            preserveScroll: true,
            onSuccess: () => {
                setProcessing(false);
                onClose();
            },
            onFinish: () => setProcessing(false),
        });
    };

    const isCancel = actionType === 'cancel';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isCancel ? 'Cancel Order' : 'Accept Order'} size="sm">
            <div className="space-y-4">
                <div className={`p-4 rounded-lg border ${
                    isCancel
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                        : 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800'
                }`}>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        Are you sure you want to <strong>{isCancel ? 'cancel' : 'accept'}</strong> the order for{' '}
                        <strong>{order.customer_name}</strong>?
                    </p>
                </div>
                <div className="flex justify-end gap-3 pt-2">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        No, Keep it
                    </Button>
                    <Button
                        type="button"
                        variant={isCancel ? 'danger' : 'primary'}
                        onClick={handleAction}
                        isLoading={processing}
                    >
                        {isCancel ? <XCircle className="w-4 h-4 mr-1.5" /> : <CheckCircle className="w-4 h-4 mr-1.5" />}
                        Yes, {isCancel ? 'Cancel' : 'Accept'}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}