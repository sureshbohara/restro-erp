import React from 'react';
import { CheckCircle, Edit3, Trash2 } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function AttendancesTable({ attendances = [], onEdit, onDelete, onStatus }) {
    if (attendances.length === 0) return <div className="card p-6 text-center"><CheckCircle className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" /><p className="text-lg font-medium text-gray-600 dark:text-gray-400">No attendance records</p></div>;

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Staff</th>
                            <th className="table-th">Date</th>
                            <th className="table-th">Check In</th>
                            <th className="table-th">Check Out</th>
                            <th className="table-th">Hours</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {attendances.map((a) => (
                            <tr key={a.id} className="table-row-hover">
                                <td className="table-td"><div><div className="font-medium text-gray-900 dark:text-white">{a.staff_name}</div><div className="text-xs text-gray-500">{a.employee_code}</div></div></td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{a.attendance_date}</td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{a.check_in || '—'}</td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{a.check_out || '—'}</td>
                                <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{a.total_hours}h</td>
                                <td className="table-td">
                                    <button onClick={() => onStatus(a.id, a.status)} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${a.status === 'present' ? 'bg-emerald-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${a.status === 'present' ? 'translate-x-6' : 'translate-x-1'}`} />
                                    </button>
                                </td>
                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        <Button variant="outline" size="sm" onClick={() => onEdit(a)} className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"><Edit3 className="w-3.5 h-3.5" /></Button>
                                        <Button variant="outline" size="sm" onClick={() => onDelete(a)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20"><Trash2 className="w-3.5 h-3.5" /></Button>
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