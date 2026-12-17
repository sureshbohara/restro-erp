import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    ShieldCheck, Search, Filter, X, User, Globe,
    CheckCircle, XCircle, Monitor
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function LoginHistoryIndex({ histories, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || '');
    const [dateFrom, setDateFrom] = useState(filters.date_from || '');
    const [dateTo, setDateTo] = useState(filters.date_to || '');

    const list = useMemo(() => histories?.data ?? [], [histories]);
    const hasActiveFilters = useMemo(() => {
        return search || status || dateFrom || dateTo;
    }, [search, status, dateFrom, dateTo]);

    const applyFilters = () => {
        router.get(
            route('login-history.index'),
            { search, status, date_from: dateFrom, date_to: dateTo },
            { preserveState: true, preserveScroll: true }
        );
    };

    const resetFilters = () => {
        setSearch('');
        setStatus('');
        setDateFrom('');
        setDateTo('');
        router.get(route('login-history.index'), {}, { preserveState: true });
    };

    const getStatusBadge = (logStatus) => {
        if (logStatus === 'success') {
            return {
                className: 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800',
                Icon: CheckCircle,
                text: 'Success',
            };
        }
        return {
            className: 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800',
            Icon: XCircle,
            text: 'Failed',
        };
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Login History', href: route('login-history.index') },
    ];

    return (
        <AppLayout>
            <Head title="Login History" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Login History" breadcrumbItems={breadcrumbItems} />
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                            <ShieldCheck className="w-4 h-4 mr-1.5" />
                            {histories?.total || 0} records
                        </span>
                    </div>
                </div>

                <div className="card p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <Filter className="w-4 h-4 text-blue-600" />
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filters</h3>
                        {hasActiveFilters && (
                            <Button variant="ghost" size="sm" onClick={resetFilters} className="ml-auto text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20">
                                <X className="w-3 h-3 mr-1" /> Clear All
                            </Button>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                        <div className="relative lg:col-span-2">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search email or IP..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10"
                            />
                        </div>
                        <select value={status} onChange={(e) => setStatus(e.target.value)} className="inputClass">
                            <option value="">All Status</option>
                            <option value="success">Success</option>
                            <option value="failed">Failed</option>
                        </select>
                        <Button onClick={applyFilters}>
                            <Search className="w-4 h-4 mr-1.5" /> Apply
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                        <input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="inputClass" />
                        <input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="inputClass" />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {list.length > 0 ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[900px]">
                                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                        <tr>
                                            <th className="table-th">User</th>
                                            <th className="table-th">Email Attempted</th>
                                            <th className="table-th">Status</th>
                                            <th className="table-th">IP Address</th>
                                            <th className="table-th">Device</th>
                                            <th className="table-th">Time</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {list.map((log) => {
                                            const badge = getStatusBadge(log.login_status);
                                            const StatusIcon = badge.Icon;
                                            return (
                                                <tr key={log.id} className="table-row-hover">
                                                    <td className="table-td">
                                                        {log.user ? (
                                                            <div className="flex items-center gap-2">
                                                                <User className="w-4 h-4 text-gray-400" />
                                                                <span className="text-sm font-medium text-gray-900 dark:text-white">{log.user.name}</span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-sm text-gray-500 dark:text-gray-400">Unknown</span>
                                                        )}
                                                    </td>
                                                    <td className="table-td font-mono text-sm">{log.email_attempted}</td>
                                                    <td className="table-td">
                                                        <span className={badge.className}>
                                                            <StatusIcon className="w-3 h-3" />
                                                            {badge.text}
                                                        </span>
                                                    </td>
                                                    <td className="table-td">
                                                        <div className="flex items-center gap-1 text-sm">
                                                            <Globe className="w-3.5 h-3.5 text-gray-400" />
                                                            {log.ip_address}
                                                        </div>
                                                    </td>
                                                    <td className="table-td">
                                                        <div className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400 max-w-xs truncate" title={log.user_agent}>
                                                            <Monitor className="w-3.5 h-3.5" />
                                                            {log.user_agent?.substring(0, 50) || '—'}
                                                        </div>
                                                    </td>
                                                    <td className="table-td">
                                                        <div className="text-sm">
                                                            <div className="font-medium text-gray-900 dark:text-white">{log.created_at_human}</div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400">{log.created_at_exact}</div>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>

                            {histories?.last_page > 1 && (
                                <div className="flex justify-center gap-1 mt-6 pt-4 border-t border-gray-200 dark:border-slate-700 px-4 pb-4">
                                    {histories.links.map((link, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => link.url && router.get(link.url, {}, { preserveState: true, preserveScroll: true })}
                                            disabled={!link.url}
                                            dangerouslySetInnerHTML={{ __html: link.label }}
                                            className={`px-3 py-1.5 rounded text-sm transition-colors ${
                                                link.active
                                                    ? 'bg-emerald-600 text-white'
                                                    : link.url
                                                        ? 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-600'
                                                        : 'bg-gray-50 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                                            }`}
                                        />
                                    ))}
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="text-center py-16">
                            <ShieldCheck className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No login history found</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {hasActiveFilters ? 'Try adjusting your filters' : 'Login activity will appear here'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}