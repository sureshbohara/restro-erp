import React, { useMemo } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Save, Plus, Trash2, ArrowLeft, FileSpreadsheet } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function JournalEntryForm({ entry = null, dropdownData = {} }) {
    const isEdit = !!entry;

    const { data, setData, post, put, processing, errors, reset } = useForm({
        branch_id: entry?.branch_id || dropdownData.branches?.[0]?.id || '',
        financial_period_id: entry?.financial_period_id || dropdownData.financial_periods?.[0]?.id || '',
        entry_date: entry?.entry_date || new Date().toISOString().split('T')[0],
        description: entry?.description || '',
        lines: entry?.lines?.length > 0 
            ? entry.lines.map(l => ({
                  account_id: l.account_id,
                  debit: Number(l.debit) || 0,
                  credit: Number(l.credit) || 0,
                  description: l.description || '',
              }))
            : [
                  { account_id: '', debit: 0, credit: 0, description: '' },
                  { account_id: '', debit: 0, credit: 0, description: '' },
              ],
    });

    const totals = useMemo(() => {
        return data.lines.reduce(
            (acc, line) => {
                acc.debit += Number(line.debit) || 0;
                acc.credit += Number(line.credit) || 0;
                return acc;
            },
            { debit: 0, credit: 0 }
        );
    }, [data.lines]);

    const isBalanced = Math.abs(totals.debit - totals.credit) < 0.01;

    const addLine = () => {
        setData('lines', [
            ...data.lines,
            { account_id: '', debit: 0, credit: 0, description: '' },
        ]);
    };

    const removeLine = (index) => {
        if (data.lines.length <= 2) {
            alert('A journal entry must have at least 2 lines.');
            return;
        }
        const newLines = [...data.lines];
        newLines.splice(index, 1);
        setData('lines', newLines);
    };

    const updateLine = (index, field, value) => {
        const newLines = [...data.lines];
        newLines[index][field] = value;
        setData('lines', newLines);
    };

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit
            ? route('accounting.journal-entries.update', entry.id)
            : route('accounting.journal-entries.store');
            
        method(url, {
            preserveScroll: true,
            onSuccess: () => {
                reset();
            },
        });
    };

    return (
        <AppLayout>
            <Head title={isEdit ? 'Edit Journal Entry' : 'New Journal Entry'} />
            
            <form onSubmit={submit} className="space-y-3">

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle={isEdit ? 'Edit Journal Entry' : 'New Journal Entry'}
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Journal Entries', href: route('accounting.journal-entries.index') },
                            { label: isEdit ? 'Edit' : 'New' },
                        ]}
                    />
                    <div className="flex gap-3">
                        <Button 
                            type="button" 
                            variant="secondary" 
                            onClick={() => router.visit(route('accounting.journal-entries.index'))}
                        >
                            <ArrowLeft className="w-4 h-4 mr-1.5" /> Cancel
                        </Button>
                        <Button type="submit" isLoading={processing} disabled={!isBalanced || processing}>
                            <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update Entry' : 'Save Draft'}
                        </Button>
                    </div>
                </div>

                <div className="card p-6 space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                        <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                        Entry Details
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Branch *</label>
                            <select
                                value={data.branch_id}
                                onChange={(e) => setData('branch_id', e.target.value)}
                                className="inputClass w-full"
                                required
                            >
                                {dropdownData.branches?.map((b) => (
                                    <option key={b.id} value={b.id}>{b.name}</option>
                                ))}
                            </select>
                            {errors.branch_id && <p className="text-red-500 text-xs mt-1">{errors.branch_id}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Financial Period *</label>
                            <select
                                value={data.financial_period_id}
                                onChange={(e) => setData('financial_period_id', e.target.value)}
                                className="inputClass w-full"
                                required
                            >
                                {dropdownData.financial_periods?.map((p) => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                            {errors.financial_period_id && <p className="text-red-500 text-xs mt-1">{errors.financial_period_id}</p>}
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Entry Date *</label>
                            <input
                                type="date"
                                value={data.entry_date}
                                onChange={(e) => setData('entry_date', e.target.value)}
                                className="inputClass w-full"
                                required
                            />
                            {errors.entry_date && <p className="text-red-500 text-xs mt-1">{errors.entry_date}</p>}
                        </div>

                        <div className="md:col-span-2 lg:col-span-4">
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                            <textarea
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className="inputClass w-full"
                                rows="2"
                                placeholder="Brief description of this journal entry..."
                            />
                            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
                        </div>
                    </div>
                </div>

                <div className="card p-6 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Entry Lines</h3>
                        <Button type="button" variant="outline" size="sm" onClick={addLine}>
                            <Plus className="w-4 h-4 mr-1.5" /> Add Line
                        </Button>
                    </div>

                    {errors.lines && (
                        <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-3 rounded-md text-sm">
                            {errors.lines}
                        </div>
                    )}

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                                <tr>
                                    <th className="table-th text-left w-1/3">Account *</th>
                                    <th className="table-th text-right w-1/6">Debit (Rs.)</th>
                                    <th className="table-th text-right w-1/6">Credit (Rs.)</th>
                                    <th className="table-th text-left w-1/3">Line Description</th>
                                    <th className="table-th text-center w-16">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {data.lines.map((line, index) => (
                                    <tr key={index}>
                                        <td className="table-td p-2">
                                            <select
                                                value={line.account_id}
                                                onChange={(e) => updateLine(index, 'account_id', e.target.value)}
                                                className="inputClass w-full text-sm"
                                                required
                                            >
                                                <option value="">Select Account</option>
                                                {dropdownData.accounts?.map((acc) => (
                                                    <option key={acc.value} value={acc.value}>
                                                        {acc.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </td>
                                        <td className="table-td p-2">
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={line.debit}
                                                onChange={(e) => updateLine(index, 'debit', e.target.value)}
                                                className="inputClass w-full text-right text-sm"
                                                placeholder="0.00"
                                            />
                                        </td>
                                        <td className="table-td p-2">
                                            <input
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                value={line.credit}
                                                onChange={(e) => updateLine(index, 'credit', e.target.value)}
                                                className="inputClass w-full text-right text-sm"
                                                placeholder="0.00"
                                            />
                                        </td>
                                        <td className="table-td p-2">
                                            <input
                                                type="text"
                                                value={line.description}
                                                onChange={(e) => updateLine(index, 'description', e.target.value)}
                                                className="inputClass w-full text-sm"
                                                placeholder="Optional note"
                                            />
                                        </td>
                                        <td className="table-td p-2 text-center">
                                            <button
                                                type="button"
                                                onClick={() => removeLine(index)}
                                                className="text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                                                title="Remove Line"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="bg-emerald-50 dark:bg-emerald-900/20 border-t-2 border-emerald-200 dark:border-emerald-800 font-semibold">
                                <tr>
                                    <td className="table-td p-3 text-right text-emerald-800 dark:text-emerald-300">Totals:</td>
                                    <td className={`table-td p-3 text-right font-mono ${!isBalanced ? 'text-red-600' : 'text-emerald-700 dark:text-emerald-400'}`}>
                                        {fmtMoney(totals.debit)}
                                    </td>
                                    <td className={`table-td p-3 text-right font-mono ${!isBalanced ? 'text-red-600' : 'text-emerald-700 dark:text-emerald-400'}`}>
                                        {fmtMoney(totals.credit)}
                                    </td>
                                    <td colSpan="2" className="table-td p-3">
                                        {!isBalanced && (
                                            <span className="text-xs text-red-600 font-medium">
                                                Difference: Rs. {fmtMoney(Math.abs(totals.debit - totals.credit))}
                                            </span>
                                        )}
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </div>
            </form>
        </AppLayout>
    );
}