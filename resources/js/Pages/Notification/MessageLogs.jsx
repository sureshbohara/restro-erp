import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { MessageSquare, Search, Filter, X, Eye, Mail, Phone, Smartphone } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function MessageLogsIndex({ logs = {}, filters = {}, channels = [], statuses = [] }) {
    const [search, setSearch] = useState(filters.search || '');
    const [channel, setChannel] = useState(filters.channel || '');
    const [status, setStatus] = useState(filters.status || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const list = useMemo(() => logs?.data ?? [], [logs]);
    const hasActiveFilters = useMemo(() => search || channel || status || dateFrom || dateTo, [search, channel, status, dateFrom, dateTo]);

    const applyFilters = () => {
        router.get(
            route('notifications.message-logs.index'),
            { search, channel, status, date_from: dateFrom, date_to: dateTo },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilters = () => {
        setSearch(''); setChannel(''); setStatus(''); setDateFrom(''); setDateTo('');
        router.get(route('notifications.message-logs.index'), {}, { preserveState: true });
    };

    const getChannelIcon = (ch) => {
        const icons = { sms: Phone, email: Mail, whatsapp: Smartphone };
        return icons[ch] || MessageSquare;
    };

    const getStatusBadge = (st) => {
        const styles = {
            queued: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
            sent: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            delivered: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
            failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        };
        return styles[st] || styles.queued;
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Message Logs', href: route('notifications.message-logs.index') },
    ];

    return (
        <AppLayout>
            <Head title="Message Logs" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Message Logs" breadcrumbItems={breadcrumbItems} />
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                        <MessageSquare className="w-4 h-4 mr-1.5" />
                        {logs?.total || 0} messages
                    </span>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
                        <div className="relative lg:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input type="text" placeholder="Search recipient, message..." value={search} onChange={(e) => setSearch(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && applyFilters()} className="inputClass pl-10" />
                        </div>
                        <select value={channel} onChange={(e) => setChannel(e.target.value)} className="inputClass">
                            <option value="">All Channels</option>
                            {channels.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="inputClass">
                            <option value="">All Status</option>
                            {statuses.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                        </select>
                        <Button onClick={applyFilters}><Search className="w-4 h-4 mr-1.5" /> Apply</Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="inputClass" />
                        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="inputClass" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {list.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[900px]">
                                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                    <tr>
                                        <th className="table-th">Channel</th>
                                        <th className="table-th">Campaign</th>
                                        <th className="table-th">Recipient</th>
                                        <th className="table-th">Message</th>
                                        <th className="table-th">Status</th>
                                        <th className="table-th">Sent At</th>
                                        <th className="table-th text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                    {list.map((log) => {
                                        const ChannelIcon = getChannelIcon(log.channel);
                                        return (
                                            <tr key={log.id} className="table-row-hover">
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium capitalize ${
                                                        log.channel === 'sms' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                        log.channel === 'email' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                                                        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                    }`}>
                                                        <ChannelIcon className="w-3.5 h-3.5" />
                                                        {log.channel}
                                                    </span>
                                                </td>

                                                <td className="table-td">
                                                        {log.campaign ? (
                                                            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                                                {log.campaign.name}
                                                            </span>
                                                        ) : (
                                                            <span className="text-xs text-gray-400">Manual</span>
                                                        )}
                                                  </td>

                                                <td className="table-td">
                                                    <div>
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">{log.recipient}</p>
                                                        {log.customer && <p className="text-xs text-gray-500 dark:text-gray-400">{log.customer.name}</p>}
                                                    </div>
                                                </td>
                                                <td className="table-td">
                                                    <p className="text-sm text-gray-700 dark:text-gray-300 truncate max-w-xs" title={log.message}>
                                                        {log.message?.substring(0, 80)}{log.message?.length > 80 ? '...' : ''}
                                                    </p>
                                                    {log.template && <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Template: {log.template}</p>}
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadge(log.status)}`}>
                                                        {log.status}
                                                    </span>
                                                    {log.error && <p className="text-xs text-red-600 dark:text-red-400 mt-1" title={log.error}>⚠️ Error</p>}
                                                </td>
                                                <td className="table-td">
                                                    <div className="text-sm">
                                                        <div className="font-medium text-gray-900 dark:text-white">{log.sent_at || 'Pending'}</div>
                                                        <div className="text-xs text-gray-500 dark:text-gray-400">{log.created_at}</div>
                                                    </div>
                                                </td>
                                                <td className="table-td text-right">
                                                    <Link href={route('notifications.message-logs.show', log.id)}>
                                                        <Button variant="outline" size="sm"><Eye className="w-3.5 h-3.5" /></Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <MessageSquare className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No message logs found</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {hasActiveFilters ? 'Try adjusting your filters' : 'Sent messages will appear here'}
                            </p>
                        </div>
                    )}

                    {logs?.last_page > 1 && (
                        <div className="flex justify-center gap-1 mt-6 pt-4 border-t border-gray-200 dark:border-slate-700 px-4 pb-4">
                            {logs.links.map((link, idx) => (
                                <button key={idx} onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })} disabled={!link.url} dangerouslySetInnerHTML={{ __html: link.label }} className={`px-3 py-1.5 rounded text-sm transition-colors ${
                                    link.active ? 'bg-emerald-600 text-white' : link.url ? 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600' : 'bg-gray-50 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                                }`} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}