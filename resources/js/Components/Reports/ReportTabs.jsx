import React, { useMemo } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { cn } from '@/Utils/cn';

export default function ReportTabs({ tabs = [] }) {
    const { url } = usePage();

    const currentPath = useMemo(() => {
        if (!url) return '/';
        return url.replace(/^https?:\/\/[^/]+/, '').split('?')[0];
    }, [url]);

    return (
        <div className="card p-1.5 flex gap-1 overflow-x-auto">
            {tabs.map((tab) => {
                let targetPath = '';
                try {
                    targetPath = route(tab.href, {}, false)
                        .replace(/^https?:\/\/[^/]+/, '')
                        .split('?')[0];
                } catch (e) {
                    targetPath = tab.href;
                }

                const isActive =
                    currentPath === targetPath ||
                    currentPath.startsWith(targetPath + '/');

                const Icon = tab.icon;

                return (
                    <Link
                        key={tab.href}
                        href={route(tab.href)}
                        className={cn(
                            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap flex-shrink-0',
                            isActive
                                ? 'bg-primary-600 text-white shadow-sm shadow-primary-500/20'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700'
                        )}
                    >
                        {Icon && <Icon className="w-4 h-4" />}
                        {tab.label}
                    </Link>
                );
            })}
        </div>
    );
}