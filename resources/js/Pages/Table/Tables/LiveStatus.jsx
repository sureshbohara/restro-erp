import React, { useState, useMemo } from 'react';
import { Head } from '@inertiajs/react';
import { CheckCircle, Coffee, Brush, LayoutGrid, Users, Eye, Clock, Inbox } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import TableStatusModal from './TableStatusModal'; 

const STATUS_CONFIG = {
    available: {
        bg: 'bg-emerald-50 dark:bg-emerald-900/10',
        border: 'border-emerald-500',
        text: 'text-emerald-700 dark:text-emerald-400',
        dot: 'bg-emerald-500',
        label: 'Available',
    },
    occupied: {
        bg: 'bg-red-50 dark:bg-red-900/10',
        border: 'border-red-500',
        text: 'text-red-700 dark:text-red-400',
        dot: 'bg-red-500',
        label: 'Occupied',
    },
    reserved: {
        bg: 'bg-amber-50 dark:bg-amber-900/10',
        border: 'border-amber-500',
        text: 'text-amber-700 dark:text-amber-400',
        dot: 'bg-amber-500',
        label: 'Reserved',
    },
    cleaning: {
        bg: 'bg-gray-50 dark:bg-gray-800/50',
        border: 'border-gray-400',
        text: 'text-gray-600 dark:text-gray-400',
        dot: 'bg-gray-400',
        label: 'Cleaning',
    },
};

export default function LiveStatus({ layout }) {
    const tabs = useMemo(() => [
        { id: 'all', name: 'All Tables' },
        ...layout
    ], [layout]);

    const [activeFloor, setActiveFloor] = useState('all');
    
    // ⭐ NEW: Modal State
    const [selectedTable, setSelectedTable] = useState(null);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);

    const currentFloor = useMemo(() => tabs.find((f) => f.id === activeFloor), [tabs, activeFloor]);

    const allTables = useMemo(() => {
        return layout.flatMap((floor) =>
            floor.sections.flatMap((section) =>
                section.tables.map((table) => ({
                    ...table,
                    floorName: floor.name,
                    sectionName: section.name,
                }))
            )
        );
    }, [layout]);

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Live Table Status', href: route('table.tables.live-status') },
    ];

    // ⭐ NEW: Handle Table Click
    const handleTableClick = (table) => {
        setSelectedTable(table);
        setIsStatusModalOpen(true);
    };

    const TableCard = ({ table, showLocation = false }) => {
        const config = STATUS_CONFIG[table.status] || STATUS_CONFIG.available;

        return (
            // ⭐ NEW: Added onClick and cursor-pointer
            <div 
                onClick={() => handleTableClick(table)}
                className={`relative group p-3 rounded-xl border-l-4 ${config.bg} ${config.border} bg-white dark:bg-slate-800 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer`}
            >
                <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    {table.status === 'occupied' && (
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                        </span>
                    )}
                    {table.status !== 'occupied' && (
                        <span className={`h-2 w-2 rounded-full ${config.dot}`}></span>
                    )}
                </div>

                {table.is_virtual && (
                    <span className="absolute top-3 left-3 px-1.5 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 text-[9px] font-bold rounded-md uppercase tracking-wide">
                        Virtual
                    </span>
                )}

                <div className="mt-1 flex flex-col items-center justify-center text-center h-full">
                    <h3 className={`text-lg font-bold tracking-tight ${config.text} mb-1`}>
                        {table.name}
                    </h3>

                    <div className="flex items-center gap-1 text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">
                        <Users className="w-3.5 h-3.5" />
                        <span>{table.capacity} Seats</span>
                    </div>

                    {table.status === 'occupied' && (
                        <div className="w-full space-y-1.5 mb-2">
                            <div className="flex items-center justify-center gap-1 text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 py-1 rounded-md">
                                <Clock className="w-3 h-3" />
                                <span>{table.active_duration || '0 mins'}</span>
                            </div>
                            <div className="text-xs font-bold text-gray-800 dark:text-gray-200">
                                {table.active_total || 'Rs. 0.00'}
                            </div>
                        </div>
                    )}

                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${config.bg} ${config.text} border border-current border-opacity-20`}>
                        {config.label}
                    </span>

                    {showLocation && (
                        <div className="mt-2 pt-2 border-t border-gray-200 dark:border-slate-700 w-full">
                            <p className="text-[10px] text-gray-500 dark:text-gray-400 font-medium truncate">
                                {table.floorName} • {table.sectionName}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    return (
        <AppLayout>
            <Head title="Live Table Status" />
            <div className="space-y-3">
                <Breadcrumb title="Floor Plan" subTitle="Live Status" breadcrumbItems={breadcrumbItems} />

                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                    {tabs.map((tab) => {
                        const isActive = activeFloor === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => setActiveFloor(tab.id)}
                                className={`px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all duration-200 flex items-center gap-2 border ${
                                    isActive
                                        ? 'bg-primary-600 text-white border-primary-600 shadow-md shadow-primary-500/20'
                                        : 'bg-white dark:bg-slate-800 text-gray-600 dark:text-gray-300 border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-700'
                                }`}
                            >
                                {tab.id === 'all' ? <Eye className="w-4 h-4" /> : <LayoutGrid className="w-4 h-4" />}
                                {tab.name}
                            </button>
                        );
                    })}
                </div>

                {activeFloor === 'all' ? (
                    allTables.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                            {allTables.map((table) => (
                                <TableCard key={table.id} table={table} showLocation={true} />
                            ))}
                        </div>
                    ) : (
                        <div className="card p-12 text-center">
                            <Inbox className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                            <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No tables found in the system.</p>
                        </div>
                    )
                ) : (
                    <div className="space-y-6">
                        {currentFloor?.sections?.filter(section => section.tables && section.tables.length > 0).map((section) => (
                            <div key={section.id}>
                                <h3 className="text-xs font-bold text-gray-800 dark:text-gray-200 mb-3 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-primary-500"></span>
                                    {section.name}
                                </h3>
                                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                                    {section.tables.map((table) => (
                                        <TableCard key={table.id} table={table} showLocation={false} />
                                    ))}
                                </div>
                            </div>
                        ))}

                        {currentFloor?.sections?.filter(section => section.tables && section.tables.length > 0).length === 0 && (
                            <div className="card p-12 text-center">
                                <Inbox className="w-16 h-16 mx-auto mb-4 text-gray-400 opacity-30" />
                                <p className="text-lg font-medium text-gray-600 dark:text-gray-400">No tables assigned to this floor yet.</p>
                            </div>
                        )}
                    </div>
                )}

         
                <TableStatusModal 
                    isOpen={isStatusModalOpen} 
                    onClose={() => setIsStatusModalOpen(false)} 
                    table={selectedTable} 
                />
            </div>
        </AppLayout>
    );
}