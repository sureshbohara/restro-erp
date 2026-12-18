import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { FileSpreadsheet, TrendingUp, Scale, BookOpen, Users, ArrowRight, BarChart3 } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';

export default function AccountingReportsIndex() {
    const reports = [
        {
            title: 'Trial Balance',
            description: 'View debit and credit balances of all accounts to ensure books are balanced.',
            icon: FileSpreadsheet,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50 dark:bg-emerald-900/20',
            href: route('accounting.reports.trial-balance'),
        },
        {
            title: 'Profit & Loss',
            description: 'Analyze income and expenses to determine net profit or loss for a specific period.',
            icon: TrendingUp,
            color: 'text-blue-600',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            href: route('accounting.reports.profit-loss'),
        },
        {
            title: 'Balance Sheet',
            description: 'Snapshot of assets, liabilities, and equity at a specific point in time.',
            icon: Scale,
            color: 'text-purple-600',
            bg: 'bg-purple-50 dark:bg-purple-900/20',
            href: route('accounting.reports.balance-sheet'),
        },
        {
            title: 'General Ledger',
            description: 'Detailed transaction history and running balance for a specific account.',
            icon: BookOpen,
            color: 'text-amber-600',
            bg: 'bg-amber-50 dark:bg-amber-900/20',
            href: route('accounting.reports.general-ledger'),
        },
        {
            title: 'Account Statement',
            description: 'Customer or Supplier sub-ledger showing opening balance and all transactions.',
            icon: Users,
            color: 'text-rose-600',
            bg: 'bg-rose-50 dark:bg-rose-900/20',
            href: route('accounting.reports.account-statement'),
        },
    ];

    return (
        <AppLayout>
            <Head title="Accounting Reports" />
            <div className="space-y-3">
                <Breadcrumb 
                    title="Accounting" 
                    subTitle="Reports Dashboard" 
                    breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Accounting Reports', href: route('accounting.reports.index') },
                    ]} 
                />

             
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {reports.map((report, index) => (
                        <Link 
                            key={index} 
                            href={report.href}
                            className="group card p-6 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border border-gray-100 dark:border-gray-800 hover:border-emerald-200 dark:hover:border-emerald-800"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <div className={`p-3 rounded-xl ${report.bg}`}>
                                    <report.icon className={`w-6 h-6 ${report.color}`} />
                                </div>
                                <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-600 transform group-hover:translate-x-1 transition-all" />
                            </div>
                            
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 group-hover:text-emerald-600 transition-colors">
                                {report.title}
                            </h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
                                {report.description}
                            </p>
                        </Link>
                    ))}
                </div>

         
                <div className="card p-6 bg-blue-50 dark:bg-blue-900/10 border border-blue-100 dark:border-blue-800 flex items-start gap-4">
                    <BarChart3 className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                    <div>
                        <h4 className="font-bold text-blue-800 dark:text-blue-300 mb-1">💡 Accounting Best Practice</h4>
                        <p className="text-sm text-blue-700 dark:text-blue-400">
                            Always ensure your Financial Period is <strong>"Open"</strong> before generating reports. 
                            For accurate Balance Sheets and P&L, make sure all Journal Entries and Expenses for the period are <strong>"Posted"</strong> or <strong>"Paid"</strong>.
                        </p>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}