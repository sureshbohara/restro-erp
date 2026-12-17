import { useMemo } from 'react';
import { Eye, EyeOff, AlertCircle } from 'lucide-react';
import { cn } from '@/Utils/cn.js';

export default function FormInput({
    label = '',
    value = '',
    onChange,
    error = '',
    icon: Icon = null,
    type = 'text',
    required = false,
    disabled = false,
    placeholder = '',
    autoComplete = '',
    rows = 2,
    options = [],
    showPassword = false,
    onTogglePassword,
    ...rest
}) {
    const hasLeftIcon = useMemo(
        () => Icon && !['password', 'date', 'number', 'select', 'textarea'].includes(type),
        [Icon, type]
    );

    const leftPadding = hasLeftIcon ? 'pl-10' : 'pl-4';
    const rightPadding = type === 'password' ? 'pr-10' : 'pr-4';

    const baseClasses = cn(
        'w-full rounded-lg border border-gray-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors',
        leftPadding,
        rightPadding,
        error && 'border-red-500 focus:border-red-500 focus:ring-red-500/20 dark:focus:ring-red-900/30'
    );

    const handleChange = (e) => {
        if (onChange) {
            onChange(e.target.value);
        }
    };

    return (
        <div className="w-full">
            {label && (
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {label}
                    {required && <span className="text-red-500"> *</span>}
                </label>
            )}

            <div className="relative">
                {hasLeftIcon && (
                    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                )}

                {type === 'password' ? (
                    <>
                        <input
                            type={showPassword ? 'text' : 'password'}
                            value={value}
                            onChange={handleChange}
                            disabled={disabled}
                            placeholder={placeholder}
                            autoComplete={autoComplete}
                            className={baseClasses}
                            {...rest} 
                        />
                        <button
                            type="button"
                            onClick={onTogglePassword}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            tabIndex={-1}
                        >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                    </>
                ) : type === 'select' ? (
                    <select
                        value={String(value)}
                        onChange={handleChange}
                        disabled={disabled}
                        className={cn(baseClasses, 'appearance-none cursor-pointer')}
                        {...rest} 
                    >
                        {placeholder && <option value="">{placeholder}</option>}
                        {options.map((opt, index) => (
                            <option key={opt.value ?? `opt-${index}`} value={opt.value}>
                                {opt.label}
                            </option>
                        ))}
                    </select>
                ) : type === 'textarea' ? (
                    <textarea
                        value={value}
                        onChange={handleChange}
                        rows={rows}
                        disabled={disabled}
                        placeholder={placeholder}
                        className={cn(baseClasses, 'resize-none pt-2.5')}
                        {...rest} 
                    />
                ) : (
                    <input
                        type={type}
                        value={value}
                        onChange={handleChange}
                        disabled={disabled}
                        placeholder={placeholder}
                        autoComplete={autoComplete}
                        className={baseClasses}
                        {...rest} 
                    />
                )}
            </div>

            {error && (
                <p className="mt-1 text-sm text-red-600 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {error}
                </p>
            )}
        </div>
    );
}