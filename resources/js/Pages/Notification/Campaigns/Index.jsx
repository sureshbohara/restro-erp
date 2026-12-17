import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Megaphone, Search, Filter, X, Edit3, Trash2, Send, XCircle, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CampaignFormModal from './CampaignFormModal';

export default function CampaignsIndex({ campaigns = {}, filters = {}, channels = [], statuses = [], segments = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [channel, setChannel] = useState(filters.channel || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCampaign, setEditingCampaign] = useState(null);

    const list = useMemo(() => campaigns?.data ?? [], [campaigns]);
    const hasActiveFilters = useMemo(() => search || status || channel, [search, status, channel]);

    const applyFilters = () => {
        router.get(
            route('notifications.campaigns.index'),
            { search, status, channel },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilters = () => {
        setSearch('');
        setStatus('');
        setChannel('');
        router.get(route('notifications.campaigns.index'), {}, { preserveState: true });
    };

    const sendCampaign = (id) => {
        if (window.confirm('Are you sure you want to send this campaign now?')) {
            router.post(route('notifications.campaigns.send', id), {}, { preserveScroll: true });
        }
    };

    const cancelCampaign = (id) => {
        if (window.confirm('Are you sure you want to cancel this campaign?')) {
            router.post(route('notifications.campaigns.cancel', id), {}, { preserveScroll: true });
        }
    };

    const deleteCampaign = (id) => {
        if (window.confirm('Are you sure you want to delete this campaign?')) {
            router.delete(route('notifications.campaigns.destroy', id), { preserveScroll: true });
        }
    };

    const getStatusBadge = (st) => {
        const styles = {
            draft: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
            scheduled: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            sent: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
            cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        };
        return styles[st] || styles.draft;
    };

    const openCreateModal = () => {
        setEditingCampaign(null);
        setIsModalOpen(true);
    };

    const openEditModal = (campaign) => {
        setEditingCampaign(campaign);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingCampaign(null);
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Campaigns', href: route('notifications.campaigns.index') },
    ];

    return (
        <AppLayout>
            <Head title="Campaigns" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Campaigns" breadcrumbItems={breadcrumbItems} />
                    <Button variant="primary" size="md" onClick={openCreateModal}>
                        <Plus className="w-4 h-4 mr-1.5" /> Create Campaign
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Filter className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filters</h3>
                        {hasActiveFilters && (
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="ml-auto text-red-600">
                                <X className="w-3 h-3 mr-1" /> Clear All
                            </Button>
                        )}
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="relative md:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search campaigns..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select value={channel} onChange={(e) => setChannel(e.target.value)} className="inputClass">
                            <option value="">All Channels</option>
                            {channels.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="inputClass">
                            <option value="">All Status</option>
                            {statuses.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {list.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px]">
                                <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Name</th>
                                        <th className="table-th">Channel</th>
                                        <th className="table-th">Status</th>
                                        <th className="table-th">Scheduled</th>
                                        <th className="table-th">Sent At</th>
                                        <th className="table-th text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {list.map((c) => (
                                        <tr key={c.id} className="table-row-hover">
                                            <td className="table-td">
                                                <div className="flex items-center gap-2">
                                                    <Megaphone className="w-4 h-4 text-gray-400" />
                                                    <span className="font-medium text-gray-900 dark:text-white">{c.name}</span>
                                                </div>
                                            </td>
                                            <td className="table-td">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                                    {c.channel}
                                                </span>
                                            </td>
                                            <td className="table-td">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${getStatusBadge(c.status)}`}>
                                                    {c.status}
                                                </span>
                                            </td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{c.scheduled_at || '—'}</td>
                                            <td className="table-td text-sm text-gray-600 dark:text-gray-300">{c.sent_at || '—'}</td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {c.status === 'draft' && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => sendCampaign(c.id)}
                                                            className="text-primary-600 border-primary-200 dark:border-primary-800 hover:bg-primary-50 dark:hover:bg-primary-900/20"
                                                        >
                                                            <Send className="w-3.5 h-3.5" />
                                                        </Button>
                                                    )}
                                                    {['draft', 'scheduled'].includes(c.status) && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => cancelCampaign(c.id)}
                                                            className="text-amber-600 border-amber-200 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                                        >
                                                            <XCircle className="w-3.5 h-3.5" />
                                                        </Button>
                                                    )}
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openEditModal(c)}
                                                        className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </Button>
                                                    {c.status !== 'sent' && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => deleteCampaign(c.id)}
                                                            className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"
                                                        >
                                                            <Trash2 className="w-3.5 h-3.5" />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <Megaphone className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No campaigns found</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {hasActiveFilters ? 'Try adjusting your filters' : 'Create your first campaign to get started'}
                            </p>
                        </div>
                    )}

                    {campaigns?.last_page > 1 && (
                        <div className="flex justify-center gap-1 mt-6 pt-4 border-t border-gray-200 dark:border-slate-700 px-4 pb-4">
                            {campaigns.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })}
                                    disabled={!link.url}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`px-3 py-1.5 rounded text-sm transition-colors ${
                                        link.active
                                            ? 'bg-primary-600 text-white'
                                            : link.url
                                                ? 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                                                : 'bg-gray-50 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                                    }`}
                                />
                            ))}
                        </div>
                    )}
                </div>

                <CampaignFormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    campaign={editingCampaign}
                    channels={channels}
                    segments={segments}
                />
            </div>
        </AppLayout>
    );
}