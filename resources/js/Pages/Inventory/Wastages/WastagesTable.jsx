import React from 'react';
import { Link } from '@inertiajs/react';
import { Eye, Edit3, Trash2, AlertTriangle } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const TYPE_CONFIG = {
    wastage: { label: 'Wastage', cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    damage: { label: 'Damage', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
    expired: { label: 'Expired', cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
};

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export default function WastagesTable({ wastages = [], onEdit, onDelete }) {
    if (wastages.length === 0) {
        return (
            <div className="card p-6 text-center">
                <AlertTriangle className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No wastage records found</p>
                <p className="text-sm text-gray-400 mt-1">Record your first wastage to get started</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Date</th>
                        <th className="table-th">Item</th>
                        <th className="table-th">Store</th>
                        <th className="table-th text-center">Quantity</th>
                        <th className="table-th text-right">Cost</th>
                        <th className="table-th">Type</th>
                        <th className="table-th">Reason</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {wastages.map((wastage) => {
                        const typeConfig = TYPE_CONFIG[wastage.type] || TYPE_CONFIG.wastage;
                        return (
                            <tr key={wastage.id} className="table-row-hover">
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(wastage.wastage_date)}</td>
                                <td className="table-td">
                                    <p className="font-medium text-gray-900 dark:text-white text-sm">{wastage.item?.name || '—'}</p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">{wastage.item?.sku || '—'}</p>
                                </td>
                                <td className="table-td text-sm text-gray-900 dark:text-white">{wastage.store?.name || '—'}</td>
                                <td className="table-td text-center font-mono text-gray-700 dark:text-gray-300">{fmtNum(wastage.quantity)}</td>
                                <td className="table-td text-right font-mono font-semibold text-red-600 dark:text-red-400">Rs. {fmtMoney(wastage.cost)}</td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${typeConfig.cls}`}>
                                        {typeConfig.label}
                                    </span>
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate" title={wastage.reason}>{wastage.reason || '—'}</td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Link href={route('inventory.wastages.show', wastage.id)}>
                                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                <Eye className="w-3.5 h-3.5" />
                                            </Button>
                                        </Link>
                                        <Button variant="outline" size="sm" onClick={() => onEdit(wastage)} className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20">
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(wastage.id)} className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}