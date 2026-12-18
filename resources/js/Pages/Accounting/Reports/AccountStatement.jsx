import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Filter, Users } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency, formatDisplayDate } from '@/Utils/date';

export default function AccountStatement({ transactions = [], partyName, parties, filters = {}, branches = [] }) {
    const [partyType, setPartyType] = useState(filters.party_type || 'customer');
    const [partyId, setPartyId] = useState(filters.party_id || '');
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const applyFilters = () => {
        router.get(route('accounting.reports.account-statement'), { party_type: partyType, party_id: partyId, branch_id: branchId, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    return (
        <AppLayout>
            <Head title="Account Statement" />
            <div className="space-y-4">
                <Breadcrumb title="Accounting Reports" subTitle="Account Statement" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                        <select value={partyType} onChange={(e) => { setPartyType(e.target.value); setPartyId(''); }} className="inputClass">
                            <option value="customer">Customer</option>
                            <option value="supplier">Supplier</option>
                        </select>
                        <select value={partyId} onChange={(e) => setPartyId(e.target.value)} className="inputClass">
                            <option value="">Select {partyType === 'customer' ? 'Customer' : 'Supplier'}</option>
                            {parties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                        </select>
                        <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="inputClass">
                            <option value="">All Branches</option>
                            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="inputClass" placeholder="Start" />
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="inputClass" placeholder="End" />
                        <Button variant="primary" onClick={applyFilters}><Filter className="w-4 h-4 mr-1.5" /> Filter</Button>
                    </div>
                </div>

                {partyName && (
                    <div className="card overflow-hidden">
                        <div className="p-4 border-b flex items-center gap-2">
                            <Users className="w-5 h-5 text-blue-600" />
                            <h3 className="text-lg font-semibold">Statement: {partyName}</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[800px]">
                                <thead className="bg-blue-50 dark:bg-blue-900/20 border-b">
                                    <tr>
                                        <th className="table-th text-left">Date</th>
                                        <th className="table-th text-left">Reference</th>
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
                                                <td className="table-td text-right font-mono font-bold text-sm text-blue-700">{formatCurrency(tx.balance)}</td>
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