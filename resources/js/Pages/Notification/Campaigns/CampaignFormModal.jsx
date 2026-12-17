import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Megaphone, Send, Clock } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function CampaignFormModal({ isOpen, onClose, campaign = null, channels = [], segments = [] }) {
    const { data, setData, post, put, processing, errors, reset } = useForm({
        name: '',
        channel: '',
        message: '',
        segment_id: '',
        status: 'draft',
        scheduled_at: '',
    });

    useEffect(() => {
        if (isOpen) {
            setData({
                name: campaign?.name ?? '',
                channel: campaign?.channel ?? '',
                message: campaign?.message ?? '',
                segment_id: campaign?.segment_id ?? '',
                status: campaign?.status ?? 'draft',
                scheduled_at: campaign?.scheduled_at ? String(campaign.scheduled_at).substring(0, 16) : '',
            });
        } else {
            reset();
        }
    }, [isOpen, campaign]);

    const submit = (e) => {
        e.preventDefault();
        const onSuccess = () => {
            reset();
            onClose();
        };
        if (campaign) {
            put(route('notifications.campaigns.update', campaign.id), { preserveScroll: true, onSuccess });
        } else {
            post(route('notifications.campaigns.store'), { preserveScroll: true, onSuccess });
        }
    };

    const statusOptions = [
        { value: 'draft', label: 'Draft' },
        { value: 'scheduled', label: 'Scheduled' },
    ];

    const isReadOnly = campaign?.status === 'sent' || campaign?.status === 'cancelled';

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={campaign ? 'Edit Campaign' : 'Create Campaign'} size="xl">
            <form onSubmit={submit} className="space-y-5">

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormInput
                        label="Campaign Name"
                        value={data.name}
                        onChange={(value) => setData('name', value)}
                        error={errors.name}
                        required
                        placeholder="e.g., Summer Sale 2026"
                        disabled={isReadOnly}
                    />
                    <FormInput
                        label="Channel"
                        type="select"
                        value={data.channel}
                        onChange={(value) => setData('channel', value)}
                        error={errors.channel}
                        options={channels}
                        placeholder="Select channel"
                        required
                        disabled={isReadOnly}
                    />
                    <FormInput
                        label="Target Segment"
                        type="select"
                        value={data.segment_id}
                        onChange={(value) => setData('segment_id', value)}
                        error={errors.segment_id}
                        options={segments}
                        placeholder="Select segment"
                        disabled={isReadOnly}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        Message <span className="text-red-500">*</span>
                    </label>
                    <textarea
                        value={data.message}
                        onChange={(e) => setData('message', e.target.value)}
                        rows="4"
                        className="inputClass resize-none"
                        placeholder="Write your campaign message here..."
                        required
                        disabled={isReadOnly}
                    />
                    {errors.message && <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.message}</p>}
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {data.message.length} / 5000 characters
                    </p>
                </div>

                <div className="flex items-center gap-2 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Clock className="w-5 h-5 text-primary-600" />
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Schedule & Status</h3>
                    {isReadOnly && (
                        <span className={`ml-auto px-2.5 py-1 rounded-full text-xs font-semibold ${
                            campaign.status === 'sent' 
                                ? 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                        }`}>
                            {campaign.status.toUpperCase()} - Read Only
                        </span>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormInput
                        label="Status"
                        type="select"
                        value={data.status}
                        onChange={(value) => setData('status', value)}
                        error={errors.status}
                        options={statusOptions}
                        disabled={isReadOnly}
                    />
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Scheduled At
                        </label>
                        <input
                            type="datetime-local"
                            value={data.scheduled_at}
                            onChange={(e) => setData('scheduled_at', e.target.value)}
                            className="inputClass"
                            disabled={isReadOnly}
                        />
                        {errors.scheduled_at && (
                            <p className="mt-1 text-sm text-red-600 dark:text-red-400">{errors.scheduled_at}</p>
                        )}
                    </div>
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    {!isReadOnly && (
                        <Button type="submit" isLoading={processing} disabled={processing}>
                            <Send className="w-5 h-5 mr-2" />
                            {campaign ? 'Update Campaign' : 'Create Campaign'}
                        </Button>
                    )}
                </div>
            </form>
        </Modal>
    );
}