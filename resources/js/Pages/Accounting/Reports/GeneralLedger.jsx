import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Filter, BookOpen } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency, formatDisplayDate } from '@/Utils/date';

export default function GeneralLedger({ transactions = [], account, accounts, filters = {}, branches = [] }) {
    const [accountId, setAccountId] = useState(filters.account_id || '');
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const applyFilters = () => {
        router.get(route('accounting.reports.general-ledger'), { account_id: accountId, branch_id: branchId, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    return (
        <AppLayout>
            <Head title="General Ledger" />
            <div className="space-y-4">
                <Breadcrumb title="Accounting Reports" subTitle="General Ledger" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <select value={accountId} onChange={(e) => setAccountId(e.target.value)} className="inputClass">
                            <option value="">Select Account</option>
                            {accounts.map(a => <option key={a.id} value={a.id}>{a.code} - {a.name}</option>)}
                        </select>
                        <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="inputClass">
                            <option value="">All Branches</option>
                            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="inputClass" />
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="inputClass" />
                        <Button variant="primary" onClick={applyFilters}><Filter className="w-4 h-4 mr-1.5" /> Filter</Button>
                    </div>
                </div>

                {account && (
                    <div className="card overflow-hidden">
                        <div className="p-4 border-b flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <BookOpen className="w-5 h-5 text-emerald-600" />
                                <h3 className="text-lg font-semibold">General Ledger: {account.code} - {account.name}</h3>
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[800px]">
                                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b">
                                    <tr>
                                        <th className="table-th text-left">Date</th>
                                        <th className="table-th text-left">Entry No</th>
                                        <th className="table-th text-left">Description</th>
                                        <th className="table-th text-right">Debit</th>
                                        <th className="table-th text-right">Credit</th>
                                        <th className="table-th text-right">Balance</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {transactions.length === 0 ? (
                                        <tr><td colSpan="6" className="table-td text-center py-8 text-gray-500">No transactions found.</td></tr>
                                    ) : (
                                        transactions.map((tx, i) => (
                                            <tr key={i} className="table-row-hover">
                                                <td className="table-td text-sm">{formatDisplayDate(tx.date)}</td>
                                                <td className="table-td text-sm font-mono">{tx.entry_no}</td>
                                                <td className="table-td text-sm">{tx.description}</td>
                                                <td className="table-td text-right font-mono text-sm">{tx.debit > 0 ? formatCurrency(tx.debit) : '-'}</td>
                                                <td className="table-td text-right font-mono text-sm">{tx.credit > 0 ? formatCurrency(tx.credit) : '-'}</td>
                                                <td className="table-td text-right font-mono font-bold text-sm text-emerald-700">{formatCurrency(tx.balance)}</td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}