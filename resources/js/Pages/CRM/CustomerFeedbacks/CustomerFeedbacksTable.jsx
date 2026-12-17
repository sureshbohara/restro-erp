import React from 'react';
import { AlertCircle, CheckCircle, Clock, ChevronDown, Edit3, Trash2} from 'lucide-react';
import Button from '@/Components/Shared/Button';
import { router } from '@inertiajs/react';

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

const STATUS_CONFIG = {
    open: { 
        label: 'Open', 
        icon: AlertCircle, 
        cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200',
        next: [
            { value: 'in_progress', label: 'Mark In Progress', icon: Clock },
            { value: 'resolved', label: 'Mark Resolved', icon: CheckCircle },
        ]
    },
    in_progress: { 
        label: 'In Progress', 
        icon: Clock, 
        cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200',
        next: [
            { value: 'resolved', label: 'Mark Resolved', icon: CheckCircle },
        ]
    },
    resolved: { 
        label: 'Resolved', 
        icon: CheckCircle, 
        cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200',
        next: [] 
    },
};

export default function CustomerFeedbacksTable({ feedbacks = [], onEdit, onDelete }) {
    if (feedbacks.length === 0) {
        return (
            <div className="card p-6 text-center">
                <p className="text-gray-500">No feedback records found</p>
            </div>
        );
    }


    const handleStatusChange = (feedbackId, newStatus) => {
        if (window.confirm(`Are you sure you want to change status to "${newStatus.replace('_', ' ')}"?`)) {
            router.post(
                route('crm.customer-feedbacks.status', feedbackId),
                { status: newStatus },
                { preserveScroll: true }
            );
        }
    };

    return (
        <div className="overflow-x-auto">
            <table className="w-full min-w-[1100px]">
                <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                    <tr>
                        <th className="table-th">Date</th>
                        <th className="table-th">Customer</th>
                        <th className="table-th text-center">Rating</th>
                        <th className="table-th">Type</th>
                        <th className="table-th">Comments</th>
                        <th className="table-th text-center">Status</th>
                        <th className="table-th text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                    {feedbacks.map((fb) => {
                        const config = STATUS_CONFIG[fb.status] || STATUS_CONFIG.open;
                        const Icon = config.icon;
                        const nextStatuses = config.next || [];

                        return (
                            <tr key={fb.id} className="table-row-hover">
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300">{fmtDate(fb.created_at)}</td>
                                <td className="table-td font-medium text-gray-900 dark:text-white text-sm">
                                    {fb.customer?.name || 'Walk-in'}
                                </td>
                                <td className="table-td text-center">
                                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 font-bold text-sm">
                                        {fb.rating}
                                    </span>
                                </td>
                                <td className="table-td text-sm capitalize text-gray-700 dark:text-gray-300">
                                    {fb.type.replace('_', ' ')}
                                </td>
                                <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate" title={fb.comments}>
                                    {fb.comments || '—'}
                                </td>
                                
                  
                                <td className="table-td text-center">
                                    {nextStatuses.length > 0 ? (
                                        <div className="relative inline-block">
                                            <button
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border cursor-pointer hover:opacity-80 transition-opacity ${config.cls}`}
                                                onClick={(e) => {
                                       
                                                    const dropdown = e.currentTarget.nextElementSibling;
                                                    if (dropdown) {
                                                        dropdown.classList.toggle('hidden');
                                                    }
                                                }}
                                            >
                                                <Icon className="w-3 h-3" /> {config.label}
                                                <ChevronDown className="w-3 h-3" />
                                            </button>
                                            
                                    
                                            <div className="hidden absolute z-10 mt-1 left-1/2 -translate-x-1/2 w-48 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-lg shadow-lg py-1">
                                                {nextStatuses.map((next) => {
                                                    const NextIcon = next.icon;
                                                    return (
                                                        <button
                                                            key={next.value}
                                                            onClick={() => {
                                                                handleStatusChange(fb.id, next.value);
                                                     
                                                                const dropdown = document.querySelector(`#dropdown-${fb.id}`);
                                                                if (dropdown) dropdown.classList.add('hidden');
                                                            }}
                                                            className="w-full px-3 py-2 text-left text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-700 flex items-center gap-2"
                                                        >
                                                            <NextIcon className="w-4 h-4" />
                                                            {next.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                  
                                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium border ${config.cls}`}>
                                            <Icon className="w-3 h-3" /> {config.label}
                                        </span>
                                    )}
                                </td>

                                <td className="table-td text-right">
                                    <div className="flex items-center justify-end gap-2">
                                 
                                        {fb.status !== 'resolved' && onEdit && (
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => onEdit(fb)} 
                                                className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:hover:bg-amber-900/20"
                                            >
                                                <Edit3 className="w-3.5 h-3.5" />
                                            </Button>
                                        )}

                                
                                        {fb.status !== 'resolved' && onDelete && (
                                            <Button 
                                                variant="outline" 
                                                size="sm" 
                                                onClick={() => onDelete(fb.id)} 
                                                className="text-red-600 border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        )}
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