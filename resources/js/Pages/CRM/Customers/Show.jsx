import React, { useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    ArrowLeft, User, Wallet, Gift, TrendingUp, Award, 
    Phone, Mail, MapPin, Calendar, ArrowUpRight, ArrowDownLeft, RefreshCcw, Clock 
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import { formatCurrency, formatNumber, formatDate } from '@/Utils/date';

const WALLET_TYPE_CONFIG = {
    credit: { label: 'Credit', icon: ArrowUpRight, cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    debit: { label: 'Debit', icon: ArrowDownLeft, cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const LOYALTY_TYPE_CONFIG = {
    earned: { label: 'Earned', icon: Award, cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    redeemed: { label: 'Redeemed', icon: RefreshCcw, cls: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' },
    adjusted: { label: 'Adjusted', icon: TrendingUp, cls: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
    expired: { label: 'Expired', icon: Clock, cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
};

export default function CustomerShow({ customer }) {
    const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'wallet', 'loyalty'

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Customers', href: route('crm.customers.index') },
        { label: customer.name, href: '#' },
    ];

    return (
        <AppLayout>
            <Head title={`Customer: ${customer.name}`} />
            <div className="space-y-4">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Customer Profile" subTitle={customer.name} breadcrumbItems={breadcrumbItems} />
                    <div className="flex gap-2">
                        <Link href={route('crm.customers.index')}>
                            <Button variant="secondary" size="sm"><ArrowLeft className="w-4 h-4 mr-1.5" /> Back</Button>
                        </Link>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <SummaryCard title="Wallet Balance" value={formatCurrency(customer.wallet_balance)} icon={Wallet} color="emerald" />
                    <SummaryCard title="Loyalty Points" value={`${formatNumber(customer.loyalty_points, 0)} pts`} icon={Gift} color="blue" />
                    <SummaryCard title="Total Spent" value={formatCurrency(customer.total_spent)} icon={TrendingUp} color="purple" />
                    <SummaryCard title="Total Orders" value={formatNumber(customer.total_orders, 0)} icon={Award} color="amber" />
                </div>

                {/* Tabs Navigation */}
                <div className="border-b border-gray-200 dark:border-slate-700">
                    <nav className="flex gap-6">
                        <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={User} label="Profile Details" />
                        <TabButton active={activeTab === 'wallet'} onClick={() => setActiveTab('wallet')} icon={Wallet} label="Wallet History" />
                        <TabButton active={activeTab === 'loyalty'} onClick={() => setActiveTab('loyalty')} icon={Gift} label="Loyalty History" />
                    </nav>
                </div>

                {/* Tab Content: Profile */}
                {activeTab === 'profile' && (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 card p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <User className="w-5 h-5 text-emerald-600" /> Personal Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                <InfoRow label="Customer Code" value={customer.code || '—'} />
                                <InfoRow label="Full Name" value={customer.name} />
                                <InfoRow label="Phone" value={customer.phone} icon={Phone} />
                                <InfoRow label="Email" value={customer.email || '—'} icon={Mail} />
                                <InfoRow label="Date of Birth" value={customer.dob ? formatDate(customer.dob) : '—'} icon={Calendar} />
                                <InfoRow label="Anniversary" value={customer.anniversary ? formatDate(customer.anniversary) : '—'} icon={Calendar} />
                                <InfoRow label="Gender" value={customer.gender ? customer.gender.charAt(0).toUpperCase() + customer.gender.slice(1) : '—'} />
                                <InfoRow label="Segment" value={customer.segment ? customer.segment.toUpperCase() : '—'} />
                            </div>
                            {customer.address && (
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 flex items-center gap-1"><MapPin className="w-3 h-3" /> Address</p>
                                    <p className="text-sm text-gray-900 dark:text-white">{customer.address}</p>
                                </div>
                            )}
                        </div>

                        <div className="card p-6 space-y-4">
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                <Award className="w-5 h-5 text-purple-600" /> Membership
                            </h3>
                            <InfoRow label="Current Tier" value={
                                customer.membership_tier ? (
                                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400">
                                        {customer.membership_tier.name}
                                    </span>
                                ) : 'None'
                            } />
                            <InfoRow label="Status" value={
                                <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${customer.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-gray-100 text-gray-700'}`}>
                                    {customer.is_active ? 'Active' : 'Inactive'}
                                </span>
                            } />
                            {customer.preferences && (
                                <div className="pt-4 border-t border-gray-200 dark:border-slate-700">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Preferences / Notes</p>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 italic">{customer.preferences}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

            
                {activeTab === 'wallet' && (
                    <div className="card overflow-hidden">
                        {customer.wallet_transactions.length === 0 ? (
                            <EmptyState icon={Wallet} message="No wallet transactions found for this customer." />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[800px]">
                                    <thead className="bg-emerald-50 dark:bg-emerald-900/20 border-b border-gray-200 dark:border-slate-700">
                                        <tr>
                                            <th className="table-th">Date</th>
                                            <th className="table-th">Type</th>
                                            <th className="table-th text-right">Amount</th>
                                            <th className="table-th text-right">Balance After</th>
                                            <th className="table-th">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {customer.wallet_transactions.map((tx) => {
                                            const config = WALLET_TYPE_CONFIG[tx.type] || WALLET_TYPE_CONFIG.credit;
                                            const Icon = config.icon;
                                            return (
                                                <tr key={tx.id} className="table-row-hover">
                                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">{formatDate(tx.created_at)}</td>
                                                    <td className="table-td">
                                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.cls}`}>
                                                            <Icon className="w-3 h-3" /> {config.label}
                                                        </span>
                                                    </td>
                                                    <td className={`table-td text-right font-mono font-semibold ${tx.type === 'credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                                                        {tx.type === 'credit' ? '+' : '-'} {formatCurrency(tx.amount)}
                                                    </td>
                                                    <td className="table-td text-right font-mono text-gray-700 dark:text-gray-300">{formatCurrency(tx.balance_after)}</td>
                                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">{tx.remarks || '—'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

         
                {activeTab === 'loyalty' && (
                    <div className="card overflow-hidden">
                        {customer.loyalty_points.length === 0 ? (
                            <EmptyState icon={Gift} message="No loyalty point transactions found for this customer." />
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[800px]">
                                    <thead className="bg-blue-50 dark:bg-blue-900/20 border-b border-gray-200 dark:border-slate-700">
                                        <tr>
                                            <th className="table-th">Date</th>
                                            <th className="table-th">Type</th>
                                            <th className="table-th text-right">Points</th>
                                            <th className="table-th">Remarks</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                        {customer.loyalty_points.map((tx) => {
                                            const config = LOYALTY_TYPE_CONFIG[tx.type] || LOYALTY_TYPE_CONFIG.earned;
                                            const Icon = config.icon;
                                            return (
                                                <tr key={tx.id} className="table-row-hover">
                                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300">{formatDate(tx.created_at)}</td>
                                                    <td className="table-td">
                                                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${config.cls}`}>
                                                            <Icon className="w-3 h-3" /> {config.label}
                                                        </span>
                                                    </td>
                                                    <td className={`table-td text-right font-mono font-semibold ${tx.type === 'earned' || tx.type === 'adjusted' ? 'text-blue-600' : 'text-amber-600'}`}>
                                                        {tx.type === 'earned' || tx.type === 'adjusted' ? '+' : '-'} {formatNumber(tx.points, 0)} pts
                                                    </td>
                                                    <td className="table-td text-sm text-gray-600 dark:text-gray-300 max-w-xs truncate">{tx.remarks || '—'}</td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </AppLayout>
    );
}


function SummaryCard({ title, value, icon: Icon, color }) {
    const colorClasses = {
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400',
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400',
        amber: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400',
    };
    return (
        <div className={`card p-4 border-l-4 ${colorClasses[color]} flex items-center justify-between`}>
            <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
            <Icon className="w-8 h-8 opacity-20" />
        </div>
    );
}

function TabButton({ active, onClick, icon: Icon, label }) {
    return (
        <button
            onClick={onClick}
            className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
                active
                    ? 'border-emerald-600 text-emerald-600 dark:text-emerald-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
            }`}
        >
            <Icon className="w-4 h-4" /> {label}
        </button>
    );
}

function InfoRow({ label, value, icon: Icon }) {
    return (
        <div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5 flex items-center gap-1">
                {Icon && <Icon className="w-3 h-3" />} {label}
            </p>
            <p className="text-sm font-medium text-gray-900 dark:text-white">{value}</p>
        </div>
    );
}

function EmptyState({ icon: Icon, message }) {
    return (
        <div className="p-8 text-center">
            <Icon className="w-12 h-12 mx-auto mb-3 text-gray-400 opacity-30" />
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{message}</p>
        </div>
    );
}