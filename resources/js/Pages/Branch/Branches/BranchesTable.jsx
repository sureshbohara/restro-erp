import React from 'react';
import { Building2, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function BranchesTable({ branches = [], onEdit, onDelete, onStatus }) {
    const getTypeBadge = (t) => {
        const styles = {
            branch: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
            franchise: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            outlet: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
        };
        return styles[t] || 'bg-gray-100 text-gray-700';
    };

    if (branches.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Building2 className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No branches found</p>
                <p className="text-sm text-gray-400 mt-1">Add your first branch to get started</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Branch Name</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Type</th>
                            <th className="table-th">Contact</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {branches.map((b) => (
                            <tr key={b.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-gray-400" />
                                        <span className="font-medium text-gray-900 dark:text-white">{b.name}</span>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-gray-600 dark:text-gray-300">{b.code}</td>
                                <td className="table-td">
                                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${getTypeBadge(b.type)}`}>
                                        {b.type}
                                    </span>
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">
                                    <div>{b.phone || '—'}</div>
                                    <div className="text-xs text-gray-400">{b.email || ''}</div>
                                </td>
                                <td className="table-td">
                                    <button 
                                        onClick={() => onStatus(b.id, b.status)} 
                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${b.status === 'active' ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                    >
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${b.status === 'active' ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(b)} className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                            <Edit3 className="w-3.5 h-3.5" />
                                        </Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(b)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20">
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}