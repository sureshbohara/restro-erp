import React from 'react';
import { Users, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function StaffTable({ staff = [], onEdit, onDelete, onStatus }) {
    if (staff.length === 0) return <div className="card p-6 text-center"><Users className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" /><p className="text-lg font-medium text-gray-600 dark:text-gray-400">No staff found</p></div>;

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Employee</th>
                            <th className="table-th">Code</th>
                            <th className="table-th">Branch</th>
                            <th className="table-th">Designation</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {staff.map((s) => (
                            <tr key={s.id} className="table-row-hover">
                                <td className="table-td">
                                    <div className="flex items-center gap-3">
                                        {s.image_url ? <img src={s.image_url} alt={s.name} className="w-10 h-10 rounded-full object-cover" /> : <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center"><span className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">{s.name?.charAt(0).toUpperCase()}</span></div>}
                                        <div><div className="font-medium text-gray-900 dark:text-white">{s.name}</div><div className="text-xs text-gray-500 dark:text-gray-400">{s.phone || s.email || '—'}</div></div>
                                    </div>
                                </td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{s.employee_code}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{s.branch_name}</td>
                                <td className="table-td"><span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400">{s.designation}</span></td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(s.id, s.status)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${s.status === 'active' ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${s.status === 'active' ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(s)} className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"><Edit3 className="w-3.5 h-3.5" /></Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(s)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-3.5 h-3.5" /></Button>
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