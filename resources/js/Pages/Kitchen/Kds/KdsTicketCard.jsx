import React, { memo } from 'react';
import {
    CheckCircle, XCircle, AlertTriangle, Flame, Play, Truck,
} from 'lucide-react';
import Button from '@/Components/Shared/Button';
import { getTimerStatus, fmtQty } from './kdsUtils';

function KdsTicketCard({ order, onBumpItem, onCancel, onMarkAllReady, onStartPreparing, onMarkServed }) {
    const t = getTimerStatus(order.elapsed_minutes, order.estimated_minutes);
    const TimerIcon = t.icon;
    const readyCount = order.items.filter(i => i.status === 'ready').length;
    const totalCount = order.items.length;
    const allDone = readyCount === totalCount;

    return (
        <div className={`card overflow-hidden border-l-4 ${t.border} flex flex-col transition-all duration-300 hover:shadow-lg`}>
            
          
            <div className="p-4 border-b border-gray-200 dark:border-slate-700">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0">
                        <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate">
                            {order.order_no}
                        </p>
                        <h3 className="text-xl font-black text-gray-900 dark:text-white tracking-tight">
                            {order.kot_no}
                        </h3>
                    </div>
                    {order.priority > 0 ? (
                        <span className="flex items-center gap-1 px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 text-[10px] font-black rounded-lg animate-pulse uppercase flex-shrink-0">
                            <Flame className="w-3 h-3" /> Rush
                        </span>
                    ) : (
                        <span className={`px-2 py-1 rounded-lg text-[10px] font-black uppercase flex-shrink-0 ${t.bg} ${t.color}`}>
                            {t.label}
                        </span>
                    )}
                </div>

                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg ${t.bg} ${t.color}`}>
                    <TimerIcon className="w-4 h-4" />
                    <span className="text-base font-black">{order.elapsed_minutes}m</span>
                    <span className="text-xs font-medium opacity-70">/ {order.estimated_minutes}m target</span>
                </div>
            </div>

     
            {order.notes && (
                <div className="px-4 py-2 bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800">
                    <p className="text-xs font-bold text-amber-800 dark:text-amber-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        {order.notes}
                    </p>
                </div>
            )}

   
            <div className="flex-1 p-4 space-y-2">
                <div className="flex items-center justify-between mb-1">
                    <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                        Items
                    </p>
                    <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                        allDone
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                            : 'bg-gray-100 dark:bg-slate-700 text-gray-700 dark:text-gray-300'
                    }`}>
                        {readyCount}/{totalCount}
                    </span>
                </div>

                {order.items.map((item) => {
                    const isReady = item.status === 'ready';
                    return (
                        <div
                            key={item.id}
                            className={`flex items-center gap-3 p-3 rounded-xl border transition-all duration-200 ${
                                isReady
                                    ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-300 dark:border-emerald-700 opacity-60'
                                    : 'bg-white dark:bg-slate-700/50 border-gray-200 dark:border-slate-600 hover:border-indigo-400'
                            }`}
                        >
                            <span className={`text-xl font-black w-10 flex-shrink-0 text-center ${
                                isReady ? 'text-emerald-600 dark:text-emerald-500' : 'text-gray-900 dark:text-white'
                            }`}>
                                {fmtQty(item.quantity)}
                            </span>

                            <div className="flex-1 min-w-0">
                                <p className={`text-sm font-semibold truncate ${
                                    isReady ? 'line-through text-gray-500 dark:text-gray-400' : 'text-gray-800 dark:text-gray-100'
                                }`}>
                                    {item.name}
                                </p>
                                {item.notes && (
                                    <p className="text-[11px] text-red-600 dark:text-red-400 font-medium italic mt-0.5">
                                        ⚠ {item.notes}
                                    </p>
                                )}
                            </div>

        
                            {order.status === 'preparing' && !isReady ? (
                                <button
                                    onClick={() => onBumpItem(item.id)}
                                    className="p-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg shadow-sm hover:shadow-md transition-all active:scale-95 flex-shrink-0"
                                    title="Mark as Ready"
                                >
                                    <CheckCircle className="w-5 h-5" />
                                </button>
                            ) : isReady ? (
                                <div className="p-2.5 bg-emerald-500 text-white rounded-lg flex-shrink-0">
                                    <CheckCircle className="w-5 h-5" />
                                </div>
                            ) : (
                                <div className="p-2.5 bg-gray-200 dark:bg-slate-600 text-gray-500 rounded-lg flex-shrink-0">
                                    <CheckCircle className="w-5 h-5" />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

    
            <div className="p-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
                <div className="flex gap-2">
            
                    {!['served', 'cancelled'].includes(order.status) && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => onCancel(order.id)}
                            className="flex-1 !text-red-600 !border-red-200 hover:!bg-red-50 dark:!border-red-800 dark:hover:!bg-red-900/20"
                        >
                            <XCircle className="w-4 h-4 mr-1" />
                            Cancel
                        </Button>
                    )}


                    {order.status === 'pending' && (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onStartPreparing(order.id)}
                            className="flex-[2]"
                        >
                            <Play className="w-4 h-4 mr-1" />
                            Start Preparing
                        </Button>
                    )}

                    {order.status === 'preparing' && (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onMarkAllReady(order)}
                            disabled={allDone}
                            className="flex-[2]"
                        >
                            <CheckCircle className="w-4 h-4 mr-1" />
                            {allDone ? 'Completed' : 'Mark All Ready'}
                        </Button>
                    )}

                    {order.status === 'ready' && (
                        <Button
                            variant="primary"
                            size="sm"
                            onClick={() => onMarkServed(order.id)}
                            className="flex-[2]"
                        >
                            <Truck className="w-4 h-4 mr-1" />
                            Mark as Served
                        </Button>
                    )}

                    {order.status === 'served' && (
                        <div className="flex-[2] flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-sm">
                            <CheckCircle className="w-4 h-4 mr-1" />
                            Served ✓
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default memo(KdsTicketCard);