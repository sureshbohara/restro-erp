import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { Filter, Scale } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency } from '@/Utils/date';

export default function BalanceSheet({ data = {}, totals = {}, filters = {}, branches = [] }) {
    const [branchId, setBranchId] = useState(filters.branch_id || '');
    const [endDate, setEndDate] = useState(filters.end_date || '');

    const applyFilters = () => {
        router.get(route('accounting.reports.balance-sheet'), { branch_id: branchId, end_date: endDate }, { preserveState: true });
    };

    const renderSection = (title, items, colorClass) => (
        <div className="mb-6">
            <h4 className={`text-sm font-bold uppercase tracking-wider mb-2 ${colorClass}`}>{title}</h4>
            <table className="w-full">
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {items.map((item, idx) => (
                        <tr key={idx}>
                            <td className="py-2 pl-4 text-sm text-gray-700 dark:text-gray-300">
                                <span className="font-mono text-gray-500 mr-2">{item.code}</span>{item.name}
                            </td>
                            <td className="py-2 pr-4 text-right font-mono text-sm">{formatCurrency(item.amount)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );

    return (
        <AppLayout>
            <Head title="Balance Sheet" />
            <div className="space-y-4">
                <Breadcrumb title="Accounting Reports" subTitle="Balance Sheet" breadcrumbItems={[{ label: 'Dashboard', href: route('dashboard.index') }]} />

                <div className="card p-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <select value={branchId} onChange={(e) => setBranchId(e.target.value)} className="inputClass">
                            <option value="">All Branches</option>
                            {branches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>
                        <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="inputClass" placeholder="As of Date" />
                        <Button variant="primary" onClick={applyFilters}><Filter className="w-4 h-4 mr-1.5" /> Filter</Button>
                    </div>
                </div>

                <div className="card overflow-hidden p-6">
                    <div className="flex items-center gap-2 mb-6">
                        <Scale className="w-6 h-6 text-blue-600" />
                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">Balance Sheet</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <div>
                            {renderSection('Assets', data.asset || [], 'text-blue-600')}
                            <div className="border-t-2 border-blue-200 dark:border-blue-800 pt-3 flex justify-between items-center">
                                <span className="font-bold text-blue-800 dark:text-blue-300">Total Assets</span>
                                <span className="font-bold font-mono text-blue-800 dark:text-blue-300">{formatCurrency(totals.asset)}</span>
                            </div>
                        </div>

                        <div>
                            {renderSection('Liabilities', data.liability || [], 'text-red-600')}
                            {renderSection('Equity', data.equity || [], 'text-purple-600')}
                            <div className="border-t-2 border-red-200 dark:border-red-800 pt-3 flex justify-between items-center">
                                <span className="font-bold text-red-800 dark:text-red-300">Total Liabilities & Equity</span>
                                <span className="font-bold font-mono text-red-800 dark:text-red-300">{formatCurrency(totals.liability + totals.equity)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
                        <p className="text-sm text-gray-500">
                            Difference: <span className="font-bold">{formatCurrency(Math.abs(totals.asset - (totals.liability + totals.equity)))}</span>
                            {Math.abs(totals.asset - (totals.liability + totals.equity)) < 0.01 ? ' ✅ Balanced' : ' ⚠️ Unbalanced'}
                        </p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}