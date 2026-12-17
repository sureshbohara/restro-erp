import React from 'react';
import { Edit3, Trash2, Shield } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const fmtMoney = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2 });

export default function MembershipTiersTable({ tiers = [], onEdit, onDelete, onStatus }) {
    if (tiers.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No tiers found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Name</th>
                        <th className="table-th text-right">Min. Spend</th>
                        <th className="table-th text-right">Discount %</th>
                        <th className="table-th text-right">Points Multiplier</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {tiers.map((t) => (
                        <tr key={t.id} className="table-row-hover">
                            <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                <Shield className="w-4 h-4 text-purple-600" /> {t.name}
                            </td>
                            <td className="table-td text-right font-mono">Rs. {fmtMoney(t.min_spend)}</td>
                            <td className="table-td text-right font-mono text-emerald-600">{t.discount_percent}%</td>
                            <td className="table-td text-right font-mono">{t.points_multiplier}x</td>
                            
                            {/* ⭐ NEW: Toggle Button for Status */}
                            <td className="table-td text-center">
                                <button
                                    type="button"
                                    onClick={() => onStatus(t.id, t.is_active)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        t.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            t.is_active ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </td>

                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => onEdit(t)} 
                                        className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button 
                                        variant="outline" 
                                        size="sm" 
                                        onClick={() => onDelete(t.id)} 
                                        className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                                    >
                                        <Trash2 className="w-3.5 h-3.5" />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}