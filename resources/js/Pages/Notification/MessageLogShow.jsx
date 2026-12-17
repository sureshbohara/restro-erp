import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, MessageSquare, Mail, Phone, Smartphone, User, Building2, Clock, AlertCircle } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function MessageLogShow({ log }) {
    const getChannelIcon = (ch) => {
        const icons = { sms: Phone, email: Mail, whatsapp: Smartphone };
        return icons[ch] || MessageSquare;
    };

    const getStatusBadge = (st) => {
        const styles = {
            queued: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
            sent: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            delivered: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
            failed: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
        };
        return styles[st] || styles.queued;
    };

    const getChannelColor = (ch) => {
        const colors = {
            sms: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
            email: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            whatsapp: 'bg-primary-100 text-primary-700 dark:bg-primary-900/30 dark:text-primary-400',
        };
        return colors[ch] || 'bg-gray-100 text-gray-700';
    };

    const ChannelIcon = getChannelIcon(log.channel);

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Message Logs', href: route('notifications.message-logs.index') },
    ];

    return (
        <AppLayout>
            <Head title={`Message Log - ${log.channel}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Message Log Details" breadcrumbItems={breadcrumbItems} />
                    <Link href={route('notifications.message-logs.index')}>
                        <Button variant="secondary" size="md">
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Back to Message Logs
                        </Button>
                    </Link>
                </div>

              
                <div className="card p-6">
              
                    <div className="flex items-start gap-4">
                        <div className={`w-14 h-14 rounded-xl flex items-center justify-center flex-shrink-0 ${getChannelColor(log.channel)}`}>
                            <ChannelIcon className="w-7 h-7" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center gap-3 flex-wrap mb-2">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white capitalize">
                                    {log.channel} Message
                                </h1>
                                <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(log.status)}`}>
                                    {log.status.toUpperCase()}
                                </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-4 text-sm">
                                {log.customer && (
                                    <div className="flex items-center gap-2">
                                        <User className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Customer</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{log.customer.name}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                                {log.customer.phone} {log.customer.email && `| ${log.customer.email}`}
                                            </p>
                                        </div>
                                    </div>
                                )}
                                {log.branch && (
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-gray-400" />
                                        <div>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">Branch</p>
                                            <p className="font-medium text-gray-900 dark:text-white">{log.branch}</p>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Clock className="w-4 h-4 text-gray-400" />
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Sent At</p>
                                        <p className="font-medium text-gray-900 dark:text-white">{log.sent_at || 'Pending'}</p>
                                    </div>
                                </div>
                            </div>

                            {log.error && (
                                <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3">
                                    <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-red-800 dark:text-red-300">Error Details</p>
                                        <p className="text-sm text-red-700 dark:text-red-400 mt-1 font-mono break-all whitespace-pre-wrap">
                                            {log.error}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                 
                    <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
                        <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                            <MessageSquare className="w-5 h-5 text-primary-600" />
                            Message Content
                        </h2>

                        {log.template && (
                            <div className="mb-4">
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Template Used</p>
                                <p className="text-sm font-medium text-gray-900 dark:text-white bg-gray-50 dark:bg-slate-900/50 p-3 rounded-lg border border-gray-200 dark:border-slate-700 font-mono">
                                    {log.template}
                                </p>
                            </div>
                        )}

                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Message Body</p>
                            <div className="bg-gray-50 dark:bg-slate-900/50 p-4 rounded-lg border border-gray-200 dark:border-slate-700">
                                <p className="text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
                                    {log.message}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200 dark:border-slate-700">
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Recipient</p>
                            <p className="text-sm font-mono text-gray-900 dark:text-white">{log.recipient}</p>
                        </div>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}