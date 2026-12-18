import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { 
    TrendingUp, TrendingDown, ShoppingBag, Clock, CheckCircle2,
    XCircle, ChefHat, DollarSign, Receipt, Eye, Plus,
    Truck, Globe, Utensils, Package, ChevronRight, Target
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import DashboardCharts from '@/Components/Dashboard/DashboardCharts';
import SmartInsights from '@/Components/Dashboard/SmartInsights';

export default function Dashboard({ 
    stats = {}, 
    recentOrders = [],
    smartInsights = []
}) {
    const formatMoney = (amount) =>
        'Rs. ' + Number(amount || 0).toLocaleString('en-NP', { 
            minimumFractionDigits: 2, 
            maximumFractionDigits: 2 
        });

    const formatTime = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleTimeString('en-US', { 
            hour: '2-digit', minute: '2-digit' 
        });
    };

    const getStatusBadge = (status) => {
        const styles = {
            paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            served: 'bg-blue-50 text-blue-700 border-blue-200',
            confirmed: 'bg-amber-50 text-amber-700 border-amber-200',
            in_kitchen: 'bg-purple-50 text-purple-700 border-purple-200',
            ready: 'bg-indigo-50 text-indigo-700 border-indigo-200',
            cancelled: 'bg-red-50 text-red-700 border-red-200',
            draft: 'bg-gray-50 text-gray-700 border-gray-200',
        };
        return styles[status] || styles.draft;
    };

    const getStatusIcon = (status) => {
        const icons = {
            paid: CheckCircle2, served: CheckCircle2,
            confirmed: Clock, in_kitchen: ChefHat,
            ready: Package, cancelled: XCircle,
        };
        return icons[status] || Clock;
    };

    const currentDate = new Date().toLocaleDateString('en-US', { 
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
    });

    const avgOrderValue = stats.total_orders > 0
        ? stats.total_sales / stats.total_orders : 0;

    const tableUtilization = stats.total_tables > 0
        ? Math.round((stats.occupied_tables / stats.total_tables) * 100) : 0;

    const mainStats = [
        {
            label: "Today's Revenue",
            value: formatMoney(stats.total_sales),
            trend: '+12.5%',
            trendUp: true,
            subtext: 'vs yesterday',
            icon: DollarSign,
            accent: 'emerald',
            href: route('order.orders.index'),
        },
        {
            label: 'Total Orders',
            value: stats.total_orders || 0,
            trend: '+8.2%',
            trendUp: true,
            subtext: 'vs yesterday',
            icon: ShoppingBag,
            accent: 'blue',
            href: route('order.orders.index'),
        },
        {
            label: 'Avg. Order Value',
            value: formatMoney(avgOrderValue),
            trend: '+3.1%',
            trendUp: true,
            subtext: 'per transaction',
            icon: Target,
            accent: 'violet',
            href: route('order.orders.index'),
        },
        {
            label: 'Table Utilization',
            value: `${tableUtilization}%`,
            trend: tableUtilization > 70 ? 'High' : 'Normal',
            trendUp: tableUtilization > 70,
            subtext: `${stats.occupied_tables || 0}/${stats.total_tables || 0} occupied`,
            icon: Utensils,
            accent: 'amber',
            href: route('table.tables.live-status'),
        },
    ];

    const ACCENT = {
        emerald: {
            iconBg: 'bg-emerald-50 text-emerald-600',
            trendUp: 'bg-emerald-50 text-emerald-700',
            trendDown: 'bg-red-50 text-red-700',
            bar: 'bg-emerald-500',
        },
        blue: {
            iconBg: 'bg-blue-50 text-blue-600',
            trendUp: 'bg-blue-50 text-blue-700',
            trendDown: 'bg-red-50 text-red-700',
            bar: 'bg-blue-500',
        },
        violet: {
            iconBg: 'bg-violet-50 text-violet-600',
            trendUp: 'bg-violet-50 text-violet-700',
            trendDown: 'bg-red-50 text-red-700',
            bar: 'bg-violet-500',
        },
        amber: {
            iconBg: 'bg-amber-50 text-amber-600',
            trendUp: 'bg-amber-50 text-amber-700',
            trendDown: 'bg-red-50 text-red-700',
            bar: 'bg-amber-500',
        },
    };

    const quickActions = [
        { label: 'New Order', icon: Plus, href: route('order.orders.create'), color: 'emerald' },
        { label: 'KDS Screen', icon: ChefHat, href: route('kitchen.kds.index'), color: 'purple' },
        { label: 'Deliveries', icon: Truck, href: route('delivery.deliveries.index'), color: 'cyan' },
        { label: 'Live Tables', icon: Utensils, href: route('table.tables.live-status'), color: 'amber' },
        { label: 'Online', icon: Globe, href: route('online.online-orders.index'), color: 'pink' },
        { label: 'All Orders', icon: Receipt, href: route('order.orders.index'), color: 'blue' },
    ];

    const totalActive = stats.active_orders || 0;
    const statusList = [
        { label: 'Confirmed',  count: 0, color: 'bg-amber-500' },
        { label: 'In Kitchen', count: 0, color: 'bg-purple-500' },
        { label: 'Ready',      count: 0, color: 'bg-indigo-500' },
        { label: 'Served',     count: 0, color: 'bg-blue-500' },
        { label: 'Paid',       count: stats.total_orders || 0, color: 'bg-emerald-500' },
    ];

    return (
        <AppLayout>
            <Head title="Dashboard" />
            
            <div className="space-y-3 sm:space-y-4 max-w-full mx-auto px-3 sm:px-2 lg:px-2">
                
                {/* 1. Header Section */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white tracking-tight">
                            Dashboard
                        </h1>
                        <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">
                            See all your latest performance here.
                        </p>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-slate-800 px-4 py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 shadow-sm">
                            <Clock className="w-4 h-4 text-emerald-600" />
                            <span className="font-medium">{currentDate}</span>
                        </div>
                        <Link 
                            href={route('order.orders.create')}
                            className="flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg sm:rounded-xl font-medium text-xs sm:text-sm transition-all shadow-lg shadow-emerald-500/20"
                        >
                            <Plus className="w-4 h-4" />
                            <span className="hidden sm:inline">New Order</span>
                            <span className="sm:hidden">New</span>
                        </Link>
                    </div>
                </div>

                {/* 2. Main Stats Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {mainStats.map((stat, idx) => {
                        const accent = ACCENT[stat.accent];
                        const Icon = stat.icon;
                        const TrendIcon = stat.trendUp ? TrendingUp : TrendingDown;

                        return (
                            <Link
                                key={idx}
                                href={stat.href}
                                className="relative bg-white dark:bg-slate-800 rounded-xl border border-gray-200 dark:border-slate-700 p-4 sm:p-5 hover:shadow-md hover:-translate-y-0.5 transition-all group"
                            >
                                <div className="flex items-start justify-between mb-3 sm:mb-4">
                                    <div className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center ${accent.iconBg} group-hover:scale-110 transition-transform`}>
                                        <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                                    </div>
                                    <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] sm:text-xs font-semibold ${
                                        stat.trendUp ? accent.trendUp : accent.trendDown
                                    }`}>
                                        <TrendIcon className="w-3 h-3" />
                                        {stat.trend}
                                    </div>
                                </div>

                                <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                                    {stat.value}
                                </h3>
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
                                    {stat.label}
                                </p>
                                <p className="text-[10px] sm:text-xs text-gray-400 dark:text-gray-500 mt-0.5">
                                    {stat.subtext}
                                </p>

                                <div className="mt-3 sm:mt-4 h-1 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full ${accent.bar} transition-all duration-700`}
                                        style={{ width: `${60 + idx * 10}%` }}
                                    ></div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

                {/* 3. ⭐ NEW: Dashboard Charts Section */}
                <DashboardCharts salesTrend={stats.sales_trend || []} orderTypes={stats.order_types || []} />

                {/* 4. ⭐ NEW: Smart Insights Section */}
                <SmartInsights insights={smartInsights} />

                {/* 5. Bottom Grid: Recent Orders & Side Panels */}
                <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
                    
                    {/* Recent Orders Table */}
                    <div className="xl:col-span-2 bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
                            <div>
                                <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                                    Recent Orders
                                </h2>
                                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">Latest transactions from today</p>
                            </div>
                            <Link 
                                href={route('order.orders.index')}
                                className="text-xs sm:text-sm font-medium text-emerald-600 hover:text-emerald-700 dark:text-emerald-400 flex items-center gap-1"
                            >
                                <span className="hidden sm:inline">View All</span>
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50/50 dark:bg-slate-900/50">
                                    <tr>
                                        <th className="text-left py-3 px-4 sm:px-6 text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Order No</th>
                                        <th className="text-left py-3 px-4 sm:px-6 text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Customer</th>
                                        <th className="text-left py-3 px-4 sm:px-6 text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Status</th>
                                        <th className="text-left py-3 px-4 sm:px-6 text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Time</th>
                                        <th className="text-right py-3 px-4 sm:px-6 text-[10px] sm:text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                    {recentOrders.length > 0 ? (
                                        recentOrders.map((order) => {
                                            const StatusIcon = getStatusIcon(order.status);
                                            const customerName = order.customer?.name || 'Walk-in';
                                            const initial = customerName.charAt(0).toUpperCase();

                                            return (
                                                <tr key={order.id} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                                    <td className="py-3 sm:py-4 px-4 sm:px-6">
                                                        <Link href={route('order.orders.show', order.id)} className="font-mono text-xs sm:text-sm font-semibold text-emerald-600 dark:text-emerald-400 hover:underline whitespace-nowrap">
                                                            {order.order_no}
                                                        </Link>
                                                    </td>
                                                    <td className="py-3 sm:py-4 px-4 sm:px-6">
                                                        <div className="flex items-center gap-2 sm:gap-3">
                                                            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center text-white text-[10px] sm:text-xs font-bold shadow-sm flex-shrink-0">
                                                                {initial}
                                                            </div>
                                                            <div className="min-w-0">
                                                                <p className="text-xs sm:text-sm font-medium text-gray-900 dark:text-white truncate max-w-[120px] sm:max-w-none">{customerName}</p>
                                                                <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 truncate">
                                                                    {order.waiter?.name || 'No waiter'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="py-3 sm:py-4 px-4 sm:px-6">
                                                        <span className={`inline-flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 text-[10px] sm:text-xs font-medium rounded-full border whitespace-nowrap ${getStatusBadge(order.status)}`}>
                                                            <StatusIcon className="w-3 h-3 flex-shrink-0" />
                                                            <span className="hidden sm:inline">{order.status.replace('_', ' ').toUpperCase()}</span>
                                                            <span className="sm:hidden">{order.status.toUpperCase()}</span>
                                                        </span>
                                                    </td>
                                                    <td className="py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm text-gray-600 dark:text-gray-300 font-mono whitespace-nowrap">
                                                        {formatTime(order.created_at)}
                                                    </td>
                                                    <td className="py-3 sm:py-4 px-4 sm:px-6 text-right">
                                                        <Link href={route('order.orders.show', order.id)} className="p-1.5 sm:p-2 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 rounded-lg transition-colors inline-block">
                                                            <Eye className="w-4 h-4" />
                                                        </Link>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="px-4 sm:px-6 py-12 sm:py-16 text-center">
                                                <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 rounded-full bg-gray-100 dark:bg-slate-700 flex items-center justify-center">
                                                    <ShoppingBag className="w-7 h-7 sm:w-8 sm:h-8 text-gray-400 dark:text-gray-500" />
                                                </div>
                                                <p className="text-sm font-medium text-gray-900 dark:text-white">No orders today</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">New orders will appear here automatically</p>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Right Side Panels */}
                    <div className="space-y-4 sm:space-y-6">
                        
                        {/* Quick Actions */}
                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-4 sm:p-6">
                            <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white mb-3 sm:mb-4 flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
                                Quick Actions
                            </h2>
                            <div className="grid grid-cols-3 gap-2 sm:gap-3">
                                {quickActions.map((action) => (
                                    <Link 
                                        key={action.label}
                                        href={action.href}
                                        className="flex flex-col items-center justify-center p-2 sm:p-4 rounded-xl border border-gray-100 dark:border-slate-700 hover:shadow-md transition-all group bg-gray-50/50 dark:bg-slate-900/50"
                                    >
                                        <div className={`p-2 sm:p-2.5 rounded-lg bg-${action.color}-100 dark:bg-${action.color}-500/10 group-hover:scale-110 transition-transform duration-300`}>
                                            <action.icon className={`w-4 h-4 sm:w-5 sm:h-5 text-${action.color}-600 dark:text-${action.color}-400`} />
                                        </div>
                                        <span className="text-[9px] sm:text-[11px] font-semibold text-gray-700 dark:text-gray-300 mt-1.5 sm:mt-2 text-center leading-tight">
                                            {action.label}
                                        </span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Today's Summary */}
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 text-white shadow-xl shadow-emerald-500/20 p-4 sm:p-6">
                            <div className="absolute top-0 right-0 -mt-4 -mr-4 w-20 h-20 sm:w-24 sm:h-24 bg-white/10 rounded-full blur-2xl"></div>
                            <div className="absolute bottom-0 left-0 -mb-4 -ml-4 w-24 h-24 sm:w-32 sm:h-32 bg-black/10 rounded-full blur-2xl"></div>
                            
                            <h2 className="text-base sm:text-lg font-bold mb-4 sm:mb-6 flex items-center gap-2 relative z-10">
                                <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />
                                Today's Summary
                            </h2>
                            <div className="space-y-3 sm:space-y-4 relative z-10">
                                <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-white/20">
                                    <span className="text-xs sm:text-sm text-emerald-100">Total Revenue</span>
                                    <span className="text-lg sm:text-xl font-bold">{formatMoney(stats.total_sales)}</span>
                                </div>
                                <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-white/20">
                                    <span className="text-xs sm:text-sm text-emerald-100">Completed Orders</span>
                                    <span className="text-lg sm:text-xl font-bold">{stats.total_orders || 0}</span>
                                </div>
                                <div className="flex items-center justify-between pb-2 sm:pb-3 border-b border-white/20">
                                    <span className="text-xs sm:text-sm text-emerald-100">Active Tables</span>
                                    <span className="text-lg sm:text-xl font-bold">
                                        {stats.occupied_tables || 0} 
                                        <span className="text-xs sm:text-sm text-emerald-200 font-normal"> / {stats.total_tables || 0}</span>
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-xs sm:text-sm text-emerald-100">Deliveries Done</span>
                                    <span className="text-lg sm:text-xl font-bold">{stats.delivered_today || 0}</span>
                                </div>
                            </div>

                            <Link 
                                href={route('order.orders.index')}
                                className="mt-4 sm:mt-6 w-full flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-white text-emerald-700 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm hover:bg-emerald-50 transition-colors shadow-lg relative z-10"
                            >
                                <span className="hidden sm:inline">View Detailed Report</span>
                                <span className="sm:hidden">View Report</span>
                                <ChevronRight className="w-4 h-4" />
                            </Link>
                        </div>

                        {/* Order Status */}
                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-100 dark:border-slate-700 shadow-sm p-4 sm:p-6">
                            <div className="flex items-center justify-between mb-4 sm:mb-6">
                                <div>
                                    <h2 className="text-base sm:text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                        <Target className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
                                        Order Status
                                    </h2>
                                    <p className="text-[10px] sm:text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        Active distribution
                                    </p>
                                </div>
                                <span className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                                    {totalActive}
                                </span>
                            </div>

                            <div className="space-y-3 sm:space-y-4">
                                {statusList.map((status) => {
                                    const percentage = totalActive > 0
                                        ? Math.round((status.count / totalActive) * 100) : 0;

                                    return (
                                        <div key={status.label}>
                                            <div className="flex items-center justify-between mb-1 sm:mb-1.5">
                                                <div className="flex items-center gap-2">
                                                    <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${status.color}`}></span>
                                                    <span className="text-[10px] sm:text-xs font-medium text-gray-700 dark:text-gray-300">
                                                        {status.label}
                                                    </span>
                                                </div>
                                                <span className="text-[10px] sm:text-xs font-bold text-gray-900 dark:text-white">
                                                    {status.count}
                                                </span>
                                            </div>
                                            <div className="w-full h-1 sm:h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${status.color} rounded-full transition-all duration-700`}
                                                    style={{ width: `${percentage}%` }}
                                                ></div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-100 dark:border-slate-700 grid grid-cols-2 gap-2 sm:gap-3">
                                <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                                    <p className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                                        {stats.active_kots || 0}
                                    </p>
                                    <p className="text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium mt-0.5">
                                        Kitchen
                                    </p>
                                </div>
                                <div className="text-center p-2 sm:p-3 bg-gray-50 dark:bg-slate-900/50 rounded-lg">
                                    <p className="text-base sm:text-lg font-bold text-gray-900 dark:text-white">
                                        {stats.overdue_kots || 0}
                                    </p>
                                    <p className="text-[9px] sm:text-[10px] text-gray-500 dark:text-gray-400 uppercase font-medium mt-0.5">
                                        Overdue
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}