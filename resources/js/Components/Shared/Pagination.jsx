import React from 'react';
import { Link } from '@inertiajs/react';

export default function Pagination({ links, from, to, total }) {
    if (!links || links.length <= 3) return null;

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800/50">
            <div className="text-sm text-gray-600 dark:text-gray-400 mb-3 sm:mb-0">
                Showing <span className="font-medium">{from || 0}</span> to{' '}
                <span className="font-medium">{to || 0}</span> of{' '}
                <span className="font-medium">{total}</span> results
            </div>
            <div className="flex flex-wrap gap-1">
                {links.map((link, index) =>
                    link.url ? (
                        <Link
                            key={index}
                            href={link.url}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            className={`px-3 py-1.5 text-sm rounded-md border transition-colors ${
                                link.active
                                    ? 'bg-emerald-600 text-white border-emerald-600'
                                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-slate-600 hover:bg-gray-50 dark:hover:bg-slate-600'
                            }`}
                        />
                    ) : (
                        <span
                            key={index}
                            dangerouslySetInnerHTML={{ __html: link.label }}
                            className="px-3 py-1.5 text-sm rounded-md border border-gray-200 dark:border-slate-700 text-gray-400 cursor-not-allowed"
                        />
                    )
                )}
            </div>
        </div>
    );
}