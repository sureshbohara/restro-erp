import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Filter, FileSpreadsheet } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency } from '@/Utils/date';

export default function TrialBalance({ data = [], totals = {}, filters = {}, branches = [] }) {
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [startDate, setStartDate] = useState(filters.start_date || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const applyFilters = () => {
        router.get(route('accounting.reports.trial-balance'), { branch_id: branchId, start_date: startDate, end_date: endDate }, { preserveState: true });
    };

    return (
        <AppLayout>
            <Head title="Trial Balance" />
            <div className="space-y-4">
                <Breadcrumb title="Accounting" subTitle="Trial Balance" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="inputClass">
                            <option value="">All Branches</option>
                            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="inputClass" placeholder="Start Date" />
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="inputClass" placeholder="End Date" />
                        <Button variant="primary" onClick={applyFilters}><Filter className="w-4 h-4 mr-1.5" /> Filter</Button>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="p-4 border-b flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-lg font-semibold">Trial Balance Report</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[900px]">
                            <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b">
                                <tr>
                                    <th className="table-th text-left">Code</th>
                                    <th className="table-th text-left">Account Name</th>
                                    <th className="table-th text-right">Opening</th>
                                    <th className="table-th text-right">Debit</th>
                                    <th className="table-th text-right">Credit</th>
                                    <th className="table-th text-right">Closing</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y">
                                {data.map((row, i) => (
                                    <tr key={i} className="table-row-hover">
                                        <td className="table-td font-mono text-sm">{row.code}</td>
                                        <td className="table-td font-medium">{row.name}<span className="block text-xs text-gray-500">{row.group_name}</span></td>
                                        <td className="table-td text-right font-mono">{row.opening_balance > 0 ? formatCurrency(row.opening_balance) : '-'}</td>
                                        <td className="table-td text-right font-mono">{row.debit > 0 ? formatCurrency(row.debit) : '-'}</td>
                                        <td className="table-td text-right font-mono">{row.credit > 0 ? formatCurrency(row.credit) : '-'}</td>
                                        <td className="table-td text-right font-mono font-semibold text-emerald-700">{row.closing_balance > 0 ? formatCurrency(row.closing_balance) : '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-gray-50 dark:bg-gray-800 border-t-2 font-bold">
                                <tr>
                                    <td colSpan="3" className="table-td p-3 text-right">Totals:</td>
                                    <td className="table-td p-3 text-right font-mono text-emerald-700">{formatCurrency(totals.debit)}</td>
                                    <td className="table-td p-3 text-right font-mono text-emerald-700">{formatCurrency(totals.credit)}</td>
                                    <td className="table-td p-3 text-right font-mono text-emerald-700">{formatCurrency(totals.closing_debit + totals.closing_credit)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}