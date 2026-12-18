import React from 'react';
import { Edit3, Trash2, FolderTree } from 'lucide-react';
import Button from '@/Components/Shared/Button';

const getTypeBadge = (type) => {
    const styles = {
        asset: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300',
        liability: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
        equity: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-300',
        income: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300',
        expense: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300',
    };

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium capitalize ${styles[type] || styles.asset}`}>
            {type}
        </span>
    );
};

export default function AccountGroupsTable({ groups = [], onEdit, onDelete, onStatus }) {
    if (groups.length === 0) {
        return (
            <div className="card p-6 text-center">
                <FolderTree className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                <p className="text-gray-500">No account groups found</p>
            </div>
        );
    }

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[800px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th text-left">Code</th>
                        <th className="table-th text-left">Name</th>
                        <th className="table-th text-center">Type</th>
                        <th className="table-th text-left">Parent</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {groups.map((g) => (
                        <tr key={g.id} className="table-row-hover">
                            <td className="table-td font-mono font-medium text-gray-900 dark:text-white">
                                {g.code}
                            </td>
                            <td className="table-td font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                <FolderTree className="w-4 h-4 text-emerald-600" />
                                {g.name}
                            </td>
                            <td className="table-td text-center">
                                {getTypeBadge(g.type)}
                            </td>
                            <td className="table-td text-gray-600 dark:text-gray-300">
                                {g.parent?.name || '-'}
                            </td>
                            <td className="table-td text-center">
                                <button
                                    onClick={() => onStatus(g.id, g.is_active)}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                                        g.is_active ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'
                                    }`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                            g.is_active ? 'translate-x-6' : 'translate-x-1'
                                        }`}
                                    />
                                </button>
                            </td>
                            <td className="table-td text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onEdit(g)}
                                        className="text-amber-600 border-amber-200"
                                    >
                                        <Edit3 className="w-3.5 h-3.5" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => onDelete(g.id)}
                                        className="text-red-600 border-red-200"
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