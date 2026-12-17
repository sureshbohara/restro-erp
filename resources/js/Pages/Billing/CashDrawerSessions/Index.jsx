import React, { useState, useMemo } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { Search, Wallet, Filter, Lock, Unlock, TrendingUp, TrendingDown } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';

const STATUS_CONFIG = {
    open:   { label: 'Open',   cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    closed: { label: 'Closed', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

const fmtMoney = (v) =>
    Number(v ?? 0).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

const fmtDateTime = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

export default function CashDrawerSessionsIndex({ sessions = {} }) {
    const { auth } = usePage().props;
    const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);
    const [selectedSession, setSelectedSession] = useState(null);
    const [closingBalance, setClosingBalance] = useState('');
    const [remarks, setRemarks] = useState('');

    const sessionList = useMemo(() => sessions?.data ?? [], [sessions]);


    const handleOpenDrawer = () => {
        const openingBalance = prompt('Enter opening balance amount:');
        if (openingBalance !== null && !isNaN(openingBalance)) {
            router.post(route('billing.cash-drawer-sessions.store'), {
                branch_id: auth?.user?.branch_id || 1,
                opening_balance: parseFloat(openingBalance),
            });
        }
    };

    const openCloseModal = (session) => {
        setSelectedSession(session);
        setClosingBalance('');
        setRemarks('');
        setIsCloseModalOpen(true);
    };

    const handleCloseSession = (e) => {
        e.preventDefault();
        if (!selectedSession) return;

        router.post(route('billing.cash-drawer-sessions.close', selectedSession.id), {
            closing_balance: parseFloat(closingBalance),
            remarks: remarks,
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setIsCloseModalOpen(false);
                setSelectedSession(null);
            },
        });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Billing & Finance', href: '#' },
        { label: 'Cash Drawer Sessions', href: route('billing.cash-drawer-sessions.index') },
    ];

    return (
        <AppLayout>
            <Head title="Cash Drawer Sessions" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Billing & Finance"
                        subTitle="Cash Drawer Sessions"
                        breadcrumbItems={breadcrumbItems}
                    />
                    <Button variant="primary" size="md" onClick={handleOpenDrawer}>
                        <Unlock className="w-4 h-4 mr-1.5" /> Open Cash Drawer
                    </Button>
                </div>

                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Wallet className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">Cash Drawer Management</p>
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-1">
                            Open a cash drawer at the start of your shift. Close it at the end to reconcile cash payments.
                        </p>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Opened At</th>
                                    <th className="table-th">Closed At</th>
                                    <th className="table-th">User</th>
                                    <th className="table-th text-right">Opening</th>
                                    <th className="table-th text-right">Expected</th>
                                    <th className="table-th text-right">Closing</th>
                                    <th className="table-th text-right">Difference</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {sessionList.length === 0 ? (
                                    <tr>
                                        <td colSpan="9" className="table-td text-center py-12">
                                            <Wallet className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
                                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                                                No cash drawer sessions found
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    sessionList.map((session) => {
                                        const statusConfig = STATUS_CONFIG[session.status] || STATUS_CONFIG.open;
                                        const difference = session.difference ?? 0;
                                        return (
                                            <tr key={session.id} className="table-row-hover">
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDateTime(session.opened_at)}
                                                </td>
                                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                                    {fmtDateTime(session.closed_at)}
                                                </td>
                                                <td className="table-td text-sm text-gray-900 dark:text-white">
                                                    {session.user?.name || '—'}
                                                </td>
                                                <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">
                                                    Rs. {fmtMoney(session.opening_balance)}
                                                </td>
                                                <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">
                                                    Rs. {fmtMoney(session.expected_balance)}
                                                </td>
                                                <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">
                                                    Rs. {fmtMoney(session.closing_balance)}
                                                </td>
                                                <td className="table-td text-right font-mono font-semibold">
                                                    <span className={`inline-flex items-center gap-1 ${
                                                        difference > 0 ? 'text-emerald-600' : difference < 0 ? 'text-red-600' : 'text-gray-500'
                                                    }`}>
                                                        {difference > 0 ? <TrendingUp className="w-3 h-3" /> : difference < 0 ? <TrendingDown className="w-3 h-3" /> : null}
                                                        Rs. {fmtMoney(Math.abs(difference))}
                                                    </span>
                                                </td>
                                                <td className="table-td">
                                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${statusConfig.cls}`}>
                                                        {statusConfig.label}
                                                    </span>
                                                </td>
                                                <td className="table-td text-right">
                                                    {session.status === 'open' && (
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => openCloseModal(session)}
                                                            className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                                        >
                                                            <Lock className="w-4 h-4" />
                                                        </Button>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={isCloseModalOpen}
                onClose={() => {
                    setIsCloseModalOpen(false);
                    setSelectedSession(null);
                }}
                title="Close Cash Drawer"
                size="md"
            >
                <form onSubmit={handleCloseSession} className="space-y-4">
                    <div className="p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Opening Balance</p>
                                <p className="font-bold text-gray-900 dark:text-white">
                                    Rs. {fmtMoney(selectedSession?.opening_balance ?? 0)}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Expected Balance</p>
                                <p className="font-bold text-emerald-600">
                                    Rs. {fmtMoney(selectedSession?.expected_balance ?? 0)}
                                </p>
                            </div>
                        </div>
                    </div>

                    <FormInput
                        label="Actual Closing Balance (Counted Cash)"
                        type="number"
                        step="0.01"
                        value={closingBalance}
                        onChange={(v) => setClosingBalance(v)}
                        required
                        placeholder="0.00"
                    />

                    <FormInput
                        label="Remarks (Optional)"
                        type="textarea"
                        value={remarks}
                        onChange={(v) => setRemarks(v)}
                        rows={3}
                        placeholder="Any notes about the closing..."
                    />

                    <div className="flex justify-end gap-2 pt-2">
                        <Button
                            type="button"
                            variant="secondary"
                            onClick={() => setIsCloseModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" variant="primary">
                            <Lock className="w-4 h-4 mr-1.5" /> Close Drawer
                        </Button>
                    </div>
                </form>
            </Modal>
        </AppLayout>
    );
}