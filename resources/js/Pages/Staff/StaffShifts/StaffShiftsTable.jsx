import React from 'react';
import { Calendar, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function StaffShiftsTable({ staffShifts = [], onEdit, onDelete, onStatus }) {
    if (staffShifts.length === 0) return <div className="card p-6 text-center"><Calendar className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" /><p className="text-lg font-medium text-gray-600 dark:text-gray-400">No shift assignments</p></div>;

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[800px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Staff</th>
                            <th className="table-th">Shift</th>
                            <th className="table-th">Date</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {staffShifts.map((ss) => (
                            <tr key={ss.id} className="table-row-hover">
                                <td className="table-td font-medium text-gray-900 dark:text-white">{ss.staff_name}</td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{ss.shift_name}</td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{ss.shift_date}</td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(ss.id, ss.status)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${ss.status === 'scheduled' ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${ss.status === 'scheduled' ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(ss)} className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"><Edit3 className="w-3.5 h-3.5" /></Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(ss)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-3.5 h-3.5" /></Button>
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