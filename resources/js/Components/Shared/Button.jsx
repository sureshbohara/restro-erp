// resources/js/Components/Shared/Button.jsx
import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/Utils/cn.js';

export default function Button({ 
    variant = 'primary', 
    size = 'md', 
    disabled = false, 
    isLoading = false, 
    type = 'button', 
    className = '', 
    children,
    ...rest 
}) {
    const baseStyles = "inline-flex items-center justify-center font-medium rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";

    const variants = {
        primary: "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-sm", 
        secondary: "bg-gray-200 text-gray-800 hover:bg-gray-300 dark:bg-slate-700 dark:text-gray-200 dark:hover:bg-slate-600 focus:ring-gray-500",
        danger: "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500 shadow-sm",
        outline: "border border-gray-300 bg-transparent text-gray-700 hover:bg-gray-50 dark:border-slate-600 dark:text-gray-300 dark:hover:bg-slate-800",
        ghost: "text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-700",
    };

    const sizes = { 
        sm: "px-3 py-1.5 text-xs", 
        md: "px-4 py-2 text-sm", 
        lg: "px-6 py-3 text-base" 
    };

    const classes = cn(
        baseStyles, 
        variants[variant] || variants.primary, 
        sizes[size] || sizes.md, 
        className
    );

    return (
        <button 
            type={type} 
            className={classes} 
            disabled={disabled || isLoading} 
            {...rest}
        >
            {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {children}
        </button>
    );
}