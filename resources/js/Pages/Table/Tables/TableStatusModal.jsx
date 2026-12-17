import React from 'react';
import { router } from '@inertiajs/react';
import { CheckCircle, Users, Coffee, Brush, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import Button from '@/Components/Shared/Button';

const STATUS_OPTIONS = [
    { 
        key: 'available', 
        label: 'Available', 
        icon: CheckCircle, 
        description: 'Table is clean and ready for guests',
        // ⭐ Fixed: Static Tailwind classes
        activeClass: 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20',
        textClass: 'text-emerald-700 dark:text-emerald-400',
        iconClass: 'text-emerald-600 dark:text-emerald-400',
    },
    { 
        key: 'occupied', 
        label: 'Occupied', 
        icon: Users, 
        description: 'Guests are currently seated',
        activeClass: 'border-red-500 bg-red-50 dark:bg-red-900/20',
        textClass: 'text-red-700 dark:text-red-400',
        iconClass: 'text-red-600 dark:text-red-400',
    },
    { 
        key: 'reserved', 
        label: 'Reserved', 
        icon: Coffee, 
        description: 'Table is reserved for future booking',
        activeClass: 'border-amber-500 bg-amber-50 dark:bg-amber-900/20',
        textClass: 'text-amber-700 dark:text-amber-400',
        iconClass: 'text-amber-600 dark:text-amber-400',
    },
    { 
        key: 'cleaning', 
        label: 'Cleaning', 
        icon: Brush, 
        description: 'Table needs to be cleaned',
        activeClass: 'border-gray-500 bg-gray-50 dark:bg-gray-900/20',
        textClass: 'text-gray-700 dark:text-gray-400',
        iconClass: 'text-gray-600 dark:text-gray-400',
    },
];

export default function TableStatusModal({ isOpen, onClose, table }) {
    if (!table) return null;

    const handleStatusChange = (newStatus) => {
        router.post(
            route('table.tables.status', table.id), 
            { status: newStatus },
            {
                preserveScroll: true,
                onSuccess: () => {
                    onClose();
                },
                onError: (errors) => {
                    console.error('Status update failed:', errors);
                    alert('Failed to update table status. Please try again.');
                },
            }
        );
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={`Update Status: ${table.name}`} size="md">
            <div className="space-y-4">
              
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                        <h4 className="font-semibold text-gray-900 dark:text-white">{table.name}</h4>
                        <span className="text-xs text-gray-600 dark:text-gray-400">
                            {table.capacity} seats • {table.floorName || '—'} • {table.sectionName || '—'}
                        </span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                        Current Status: <strong className="capitalize">{table.status}</strong>
                    </p>
                </div>

                <p className="text-sm text-gray-600 dark:text-gray-400">
                    Select new status for this table:
                </p>
                
       
                <div className="grid grid-cols-2 gap-3">
                    {STATUS_OPTIONS.map((opt) => {
                        const Icon = opt.icon;
                        const isActive = table.status === opt.key;
                        
                        return (
                            <button
                                key={opt.key}
                                onClick={() => handleStatusChange(opt.key)}
                                disabled={isActive}
                                className={`flex flex-col items-start p-4 rounded-lg border-2 transition-all ${
                                    isActive
                                        ? `${opt.activeClass} cursor-not-allowed opacity-80`
                                        : 'border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800 cursor-pointer'
                                }`}
                            >
                                <div className="flex items-center gap-2 mb-2">
                                    <Icon className={`w-5 h-5 ${opt.iconClass}`} />
                                    <span className={`font-bold ${opt.textClass}`}>
                                        {opt.label}
                                    </span>
                                </div>
                                <p className="text-xs text-gray-600 dark:text-gray-400 text-left">
                                    {opt.description}
                                </p>
                                {isActive && (
                                    <span className="mt-2 text-[10px] font-bold text-gray-500 uppercase">
                                        ✓ Current Status
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>

          
            </div>
        </Modal>
    );
}