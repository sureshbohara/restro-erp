import React from 'react';
import { Banknote, Edit3, Trash2, CheckCircle, FileCheck } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function PayrollsTable({ payrolls = [], onEdit, onDelete, onApprove, onMarkPaid }) {
    if (payrolls.length === 0) {
        return (
            <div className="card p-6 text-center">
                <Banknote className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No payroll records found</p>
            </div>
        );
    }

    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[1000px]">
                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">Staff</th>
                            <th className="table-th">Month</th>
                            <th className="table-th">Basic</th>
                            <th className="table-th">Tips</th>
                            <th className="table-th">Deductions</th>
                            <th className="table-th">Net Salary</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {payrolls.map((p) => {
                            const statusColors = {
                                draft: 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400',
                                approved: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
                                paid: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
                            };

                            return (
                                <tr key={p.id} className="table-row-hover">
                                    <td className="table-td">
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">{p.staff_name}</div>
                                            <div className="text-xs text-gray-500">{p.employee_code}</div>
                                        </div>
                                    </td>
                                    <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">{p.month}</td>
                                    <td className="table-td font-mono text-sm text-gray-600 dark:text-gray-300">Rs. {Number(p.basic_salary || 0).toLocaleString()}</td>
                                    <td className="table-td font-mono text-sm text-emerald-600 dark:text-emerald-400">Rs. {Number(p.tips || 0).toLocaleString()}</td>
                                    <td className="table-td font-mono text-sm text-red-600 dark:text-red-400">Rs. {Number(p.deductions || 0).toLocaleString()}</td>
                                    <td className="table-td font-mono text-sm font-bold text-gray-900 dark:text-white">Rs. {Number(p.net_salary || 0).toLocaleString()}</td>
                                    <td className="table-td">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium capitalize ${statusColors[p.status] || statusColors.draft}`}>
                                            {p.status}
                                            {p.status === 'paid' && <CheckCircle className="w-3 h-3 ml-1" />}
                                        </span>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            
                                 
                                            {p.status === 'draft' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onApprove(p.id)}
                                                    className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20"
                                                    title="Approve Payroll"
                                                >
                                                    <FileCheck className="w-3.5 h-3.5 mr-1" /> Approve
                                                </Button>
                                            )}

                                   
                                            {p.status === 'approved' && (
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => onMarkPaid(p.id)}
                                                    className="text-emerald-600 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-900/20"
                                                    title="Mark as Paid & Create JE"
                                                >
                                                    <CheckCircle className="w-3.5 h-3.5 mr-1" /> Mark Paid
                                                </Button>
                                            )}

                                     
                                            {p.status !== 'paid' && (
                                                <>
                                                    <Button variant="outline" size="sm" onClick={() => onEdit(p)} className="text-amber-600 border-amber-200 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-900/20" title="Edit">
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                    </Button>
                                                    <Button variant="outline" size="sm" onClick={() => onDelete(p)} className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20" title="Delete">
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </Button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    );
}