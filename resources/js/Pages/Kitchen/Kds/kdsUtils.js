import { Clock, CheckCircle, AlertTriangle } from 'lucide-react';

export const getTimerStatus = (elapsed, estimated) => {
    const ratio = estimated > 0 ? elapsed / estimated : 1;

    if (ratio >= 1) {
        return {
            color: 'text-red-600 dark:text-red-400',
            bg: 'bg-red-100 dark:bg-red-900/30',
            border: 'border-red-500',
            icon: AlertTriangle,
            label: 'LATE',
        };
    }

    if (ratio >= 0.75) {
        return {
            color: 'text-amber-600 dark:text-amber-400',
            bg: 'bg-amber-100 dark:bg-amber-900/30',
            border: 'border-amber-500',
            icon: Clock,
            label: 'SOON',
        };
    }

    return {
        color: 'text-emerald-600 dark:text-emerald-400',
        bg: 'bg-emerald-100 dark:bg-emerald-900/30',
        border: 'border-emerald-500',
        icon: CheckCircle,
        label: 'ON TIME',
    };
};

export const fmtQty = (q) =>
    Number(q).toLocaleString('en-US', { maximumFractionDigits: 0 });