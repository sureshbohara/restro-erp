import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Calendar, ReceiptText, Download, BarChart3, FileText } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import ReportTabs from '@/Components/Reports/ReportTabs';
import { formatCurrency } from '@/Utils/date';

export default function VatReport({ filters = {}, invoices = [], summary = {} }) {
    const [from, setFrom] = useState(filters.from || '');
    const [to, setTo] = useState(filters.to || '');

    const applyFilters = () => {
        router.get(route('reports.financial.vat'), { from, to }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const tabs = [
        { label: 'Profit & Loss', href: 'reports.financial.profit-loss', icon: BarChart3 },
        { label: 'VAT Report', href: 'reports.financial.vat', icon: FileText },
    ];

    return (
        <AppLayout>
            <Head title="VAT Report" />

            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <Breadcrumb
                        title="Reports"
                        subTitle="VAT Report"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Financial', href: '#' },
                        ]}
                    />
                    <Link
                        href={route('reports.financial.export', { from, to })}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-medium"
                    >
                        <Download className="w-4 h-4" /> Export CSV
                    </Link>
                </div>

                <ReportTabs tabs={tabs} />

         
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4">
                    <div className="flex flex-col sm:flex-row gap-3 items-end">
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">From</label>
                            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="inputClass" />
                        </div>
                        <div className="flex-1">
                            <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">To</label>
                            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="inputClass" />
                        </div>
                        <Button onClick={applyFilters} variant="primary" className="py-3">
                            <Calendar className="w-4 h-4 mr-2" /> Apply
                        </Button>
                    </div>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <ReceiptText className="w-5 h-5 text-blue-600 mb-2" />
                        <p className="text-sm text-gray-500">Total Invoices</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{summary.total_invoices || 0}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-5">
                        <p className="text-sm text-gray-500">Sub Total</p>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{formatCurrency(summary.total_sub)}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-red-200 p-5 bg-red-50/50 dark:bg-red-500/5">
                        <p className="text-sm text-red-600 font-medium">VAT Collected</p>
                        <h3 className="text-2xl font-bold text-red-700 dark:text-red-400 mt-1">{formatCurrency(summary.total_vat)}</h3>
                    </div>
                    <div className="bg-white dark:bg-slate-800 rounded-xl border border-emerald-200 p-5 bg-emerald-50/50 dark:bg-emerald-500/5">
                        <p className="text-sm text-emerald-600 font-medium">Total Amount</p>
                        <h3 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mt-1">{formatCurrency(summary.total_amount)}</h3>
                    </div>
                </div>

                {/* Invoices Table */}
                <div className="bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 dark:border-slate-700">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white">VAT Invoices</h2>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-slate-900/50">
                                <tr>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Invoice No</th>
                                    <th className="text-left py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Sub Total</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">VAT</th>
                                    <th className="text-right py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Total</th>
                                    <th className="text-center py-3 px-6 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                {invoices.length > 0 ? (
                                    invoices.map((invoice) => (
                                        <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-slate-700/30">
                                            <td className="py-3 px-6 font-mono text-sm font-semibold text-gray-900 dark:text-white">{invoice.invoice_no}</td>
                                            <td className="py-3 px-6 text-sm text-gray-700 dark:text-gray-300">{new Date(invoice.invoice_date).toLocaleDateString()}</td>
                                            <td className="py-3 px-6 text-right text-sm text-gray-700 dark:text-gray-300">{formatCurrency(invoice.sub_total)}</td>
                                            <td className="py-3 px-6 text-right text-sm font-semibold text-red-600">{formatCurrency(invoice.vat_amount)}</td>
                                            <td className="py-3 px-6 text-right text-sm font-bold text-gray-900 dark:text-white">{formatCurrency(invoice.total_amount)}</td>
                                            <td className="py-3 px-6 text-center">
                                                <span className={`inline-flex px-2 py-1 text-xs font-medium rounded capitalize ${
                                                    invoice.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                                                }`}>
                                                    {invoice.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="py-12 text-center">
                                            <ReceiptText className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                                            <p className="text-sm text-gray-500">No invoices</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}