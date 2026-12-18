import React from 'react';
import { Plus, Trash2, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import Button from '@/Components/Shared/Button';

export default function OpeningBalanceModal({ 
    isOpen, 
    onClose, 
    branches, 
    customers, 
    suppliers, 
    accounts,
    data,
    setData,
    errors,
    processing,
    addRow,
    removeRow,
    updateRow,
    submit
}) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Add Opening Balances" size="xl">
            <form onSubmit={submit} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Branch *</label>
                        <select
                            value={data.branch_id}
                            onChange={(e) => setData('branch_id', e.target.value)}
                            className="inputClass w-full"
                            required
                        >
                            {branches.map((b) => (
                                <option key={b.id} value={b.id}>{b.name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">As of Date *</label>
                        <input
                            type="date"
                            value={data.as_of_date}
                            onChange={(e) => setData('as_of_date', e.target.value)}
                            className="inputClass w-full"
                            required
                        />
                    </div>
                </div>

                {errors.items && (
                    <div className="bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 p-3 rounded-md text-sm">
                        {errors.items}
                    </div>
                )}

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px]">
                        <thead className="bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                            <tr>
                                <th className="table-th text-left w-1/6">Party Type</th>
                                <th className="table-th text-left w-1/4">Party Name</th>
                                <th className="table-th text-left w-1/4">GL Account</th>
                                <th className="table-th text-center w-1/6">Type</th>
                                <th className="table-th text-right w-1/6">Amount</th>
                                <th className="table-th text-center w-16">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {data.items.map((item, index) => (
                                <tr key={index}>
                                    <td className="table-td p-2">
                                        <select
                                            value={item.party_type}
                                            onChange={(e) => updateRow(index, 'party_type', e.target.value)}
                                            className="inputClass w-full text-sm"
                                            required
                                        >
                                            <option value="customer">Customer</option>
                                            <option value="supplier">Supplier</option>
                                        </select>
                                    </td>
                                    <td className="table-td p-2">
                                        <select
                                            value={item.party_id}
                                            onChange={(e) => updateRow(index, 'party_id', e.target.value)}
                                            className="inputClass w-full text-sm"
                                            required
                                        >
                                            <option value="">Select {item.party_type === 'customer' ? 'Customer' : 'Supplier'}</option>
                                            {(item.party_type === 'customer' ? customers : suppliers).map((p) => (
                                                <option key={p.id} value={p.id}>{p.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="table-td p-2">
                                        <select
                                            value={item.account_id}
                                            onChange={(e) => updateRow(index, 'account_id', e.target.value)}
                                            className="inputClass w-full text-sm"
                                            required
                                        >
                                            <option value="">Select Account</option>
                                            {accounts.map((a) => (
                                                <option key={a.id} value={a.id}>{a.code} - {a.name}</option>
                                            ))}
                                        </select>
                                    </td>
                                    <td className="table-td p-2 text-center">
                                        <span className={`text-xs font-medium px-2 py-1 rounded ${
                                            item.type === 'receivable' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                                        }`}>
                                            {item.type === 'receivable' ? 'Receivable' : 'Payable'}
                                        </span>
                                    </td>
                                    <td className="table-td p-2">
                                        <input
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            value={item.amount}
                                            onChange={(e) => updateRow(index, 'amount', e.target.value)}
                                            className="inputClass w-full text-right text-sm"
                                            placeholder="0.00"
                                            required
                                        />
                                    </td>
                                    <td className="table-td p-2 text-center">
                                        <button
                                            type="button"
                                            onClick={() => removeRow(index)}
                                            className="text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                                            title="Remove Row"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex justify-between items-center pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={addRow}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Another Row
                    </Button>
                    
                    <div className="flex gap-3">
                        <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={processing}>
                            <Save className="w-4 h-4 mr-1.5" /> Save Balances
                        </Button>
                    </div>
                </div>
            </form>
        </Modal>
    );
}