import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Bell, Check, CheckCheck, Inbox, Eye, Clock, Filter } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function NotificationsIndex({ notifications = {}, unreadCount = 0, filters = {} }) {
    const [showUnreadOnly, setShowUnreadOnly] = useState(filters.unread === '1');
    const list = useMemo(() => notifications?.data ?? [], [notifications]);

    const toggleUnreadFilter = () => {
        const newValue = !showUnreadOnly;
        setShowUnreadOnly(newValue);
        router.get(
            route('notifications.index'),
            { unread: newValue ? '1' : null },
            { preserveState: true, preserveScroll: true }
        );
    };

    const markAsRead = (notifId) => {
        router.post(route('notifications.read', notifId), {}, { preserveScroll: true });
    };

    const markAllAsRead = () => {
        if (window.confirm('Mark all notifications as read?')) {
            router.post(route('notifications.read-all'), {}, { preserveScroll: true });
        }
    };

    const getNotifIcon = (type) => {
        const icons = {
            OrderNotification: '🛒',
            PaymentNotification: '💰',
            LowStockNotification: '⚠️',
            ReservationNotification: '📅',
            UserNotification: '👤',
        };
        return icons[type] || '🔔';
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Notifications', href: route('notifications.index') },
    ];

    return (
        <AppLayout>
            <Head title="Notifications" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Notifications" breadcrumbItems={breadcrumbItems} />
                    <div className="flex items-center gap-2">
                        <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800">
                            <Bell className="w-4 h-4 mr-1.5" />
                            {notifications?.total || 0} total
                        </span>
                        {unreadCount > 0 && (
                            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                                <Eye className="w-4 h-4 mr-1.5" />
                                {unreadCount} unread
                            </span>
                        )}
                    </div>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <Filter className="w-4 h-4 text-blue-600" />
                            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Filters</h3>
                        </div>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={toggleUnreadFilter} className={showUnreadOnly ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-300 dark:border-amber-700' : ''}>
                                <Eye className="w-4 h-4 mr-1.5" />
                                {showUnreadOnly ? 'Showing Unread' : 'Show Unread Only'}
                            </Button>
                            {unreadCount > 0 && (
                                <Button variant="primary" size="sm" onClick={markAllAsRead}>
                                    <CheckCheck className="w-4 h-4 mr-1.5" />
                                    Mark All Read
                                </Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    {list.length > 0 ? (
                        <div className="divide-y divide-gray-200 dark:divide-slate-700">
                            {list.map((notif) => (
                                <div key={notif.id} className={`p-4 hover:bg-gray-50 dark:hover:bg-slate-700/30 transition-colors ${!notif.read_at ? 'bg-blue-50/30 dark:bg-blue-900/10' : ''}`}>
                                    <div className="flex items-start gap-3">
                                        <div className="text-2xl flex-shrink-0">{getNotifIcon(notif.type)}</div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">{notif.data?.title || notif.type}</p>
                                                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{notif.data?.message || 'No message'}</p>
                                                    <div className="flex items-center gap-3 mt-2 text-xs text-gray-500 dark:text-gray-400">
                                                        <span className="flex items-center gap-1">
                                                            <Clock className="w-3 h-3" />
                                                            {notif.created_at}
                                                        </span>
                                                        {notif.read_at && (
                                                            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                                                <Check className="w-3 h-3" />
                                                                Read {notif.read_at}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                                {!notif.read_at && (
                                                    <Button variant="ghost" size="sm" onClick={() => markAsRead(notif.id)} className="text-blue-600 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20">
                                                        <Check className="w-4 h-4" />
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16">
                            <Inbox className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No notifications</p>
                            <p className="text-sm text-gray-400 mt-1">
                                {showUnreadOnly ? 'All caught up! No unread notifications.' : 'You have no notifications yet.'}
                            </p>
                        </div>
                    )}

                    {notifications?.last_page > 1 && (
                        <div className="flex justify-center gap-1 mt-6 pt-4 border-t border-gray-200 dark:border-slate-700 px-4 pb-4">
                            {notifications.links.map((link, idx) => (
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
                </div>
            </div>
        </AppLayout>
    );
}