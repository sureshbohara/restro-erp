import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { Home, ArrowLeft, AlertTriangle, Shield, Search, Server } from 'lucide-react';

export default function Error({ status }) {
    const errorConfig = {
        401: {
            title: 'Unauthorized',
            message: 'You need to log in to access this page.',
            icon: Shield,
            color: 'text-amber-600',
            bg: 'bg-amber-100 dark:bg-amber-900/30',
        },
        403: {
            title: 'Forbidden',
            message: 'You do not have permission to access this resource.',
            icon: Shield,
            color: 'text-red-600',
            bg: 'bg-red-100 dark:bg-red-900/30',
        },
        404: {
            title: 'Page Not Found',
            message: 'The page you are looking for does not exist or has been moved.',
            icon: Search,
            color: 'text-blue-600',
            bg: 'bg-blue-100 dark:bg-blue-900/30',
        },
        405: {
            title: 'Method Not Allowed',
            message: 'The HTTP method used is not supported for this route.',
            icon: AlertTriangle,
            color: 'text-orange-600',
            bg: 'bg-orange-100 dark:bg-orange-900/30',
        },
        419: {
            title: 'Session Expired',
            message: 'Your session has expired. Please refresh the page and try again.',
            icon: AlertTriangle,
            color: 'text-yellow-600',
            bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        },
        429: {
            title: 'Too Many Requests',
            message: 'You have made too many requests. Please slow down and try again later.',
            icon: AlertTriangle,
            color: 'text-purple-600',
            bg: 'bg-purple-100 dark:bg-purple-900/30',
        },
        500: {
            title: 'Server Error',
            message: 'Something went wrong on our end. Please try again later.',
            icon: Server,
            color: 'text-red-600',
            bg: 'bg-red-100 dark:bg-red-900/30',
        },
        503: {
            title: 'Service Unavailable',
            message: 'The site is currently under maintenance. Please check back soon.',
            icon: Server,
            color: 'text-gray-600',
            bg: 'bg-gray-100 dark:bg-gray-900/30',
        },
    };

    const config = errorConfig[status] || {
        title: `${status} Error`,
        message: 'An unexpected error occurred.',
        icon: AlertTriangle,
        color: 'text-gray-600',
        bg: 'bg-gray-100 dark:bg-gray-900/30',
    };

    const Icon = config.icon;

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-slate-950 flex items-center justify-center p-4">
            <Head title={`${status} - ${config.title}`} />

            <div className="max-w-lg w-full text-center">
              
                <div className={`w-24 h-24 mx-auto mb-6 rounded-full ${config.bg} flex items-center justify-center`}>
                    <Icon className={`w-12 h-12 ${config.color}`} />
                </div>

         
                <div className="text-8xl font-bold text-gray-200 dark:text-slate-800 mb-4">
                    {status}
                </div>

       
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                    {config.title}
                </h1>

     
                <p className="text-gray-600 dark:text-gray-400 mb-8 text-lg">
                    {config.message}
                </p>

     
                <div className="flex items-center justify-center gap-3">
                    <Link
                        href={route('dashboard.index')}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-medium transition-colors shadow-sm"
                    >
                        <Home className="w-4 h-4" />
                        Go to Dashboard
                    </Link>
                    <button
                        onClick={() => window.history.back()}
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                        Go Back
                    </button>
                </div>

       
                {import.meta.env.DEV && (
                    <div className="mt-12 p-4 bg-gray-100 dark:bg-slate-800 rounded-lg text-left">
                        <p className="text-xs font-mono text-gray-500 dark:text-gray-400">
                            <strong>Status:</strong> {status}<br />
                            <strong>URL:</strong> {window.location.pathname}<br />
                            <strong>Method:</strong> {config.title === 'Method Not Allowed' ? 'Check your form method (POST vs PUT)' : 'N/A'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}