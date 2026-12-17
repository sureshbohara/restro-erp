import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Monitor, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function DeviceModal({ isOpen, device = null, deviceTypes = [], branches = [], onClose }) {
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        type: '',
        device_id: '',
        branch_id: '',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (device) {
                setData({
                    name: device.name || '',
                    type: device.type || '',
                    device_id: device.device_id || '',
                    branch_id: device.branch_id || '',
                });
            } else {
                reset();
            }
        }
    }, [isOpen, device]);

    const submit = (e) => {
        e.preventDefault();
        const url = device ? route('system.devices.update', device.id) : route('system.devices.store');
        const method = device ? put : post;
        method(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onClose();
            },
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={device ? 'Edit Device' : 'Register New Device'} size="md">
            <form onSubmit={submit} className="space-y-4">
                <FormInput
                    label="Device Name"
                    value={data.name}
                    onChange={(value) => setData('name', value)}
                    error={errors.name}
                    required
                    placeholder="e.g., POS Terminal 1"
                />
                <FormInput
                    label="Device Type"
                    type="select"
                    value={data.type}
                    onChange={(value) => setData('type', value)}
                    error={errors.type}
                    options={deviceTypes}
                    placeholder="Select device type"
                    required
                />
                <FormInput
                    label="Device ID / Serial Number"
                    value={data.device_id}
                    onChange={(value) => setData('device_id', value)}
                    error={errors.device_id}
                    required
                    placeholder="e.g., POS-001"
                />
                <FormInput
                    label="Branch"
                    type="select"
                    value={data.branch_id}
                    onChange={(value) => setData('branch_id', value)}
                    error={errors.branch_id}
                    options={branches}
                    placeholder="Select branch (optional)"
                />

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700 mt-4">
                    <Button variant="secondary" type="button" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" />
                        {device ? 'Update Device' : 'Register Device'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}