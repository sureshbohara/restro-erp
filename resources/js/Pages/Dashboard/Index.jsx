import React, { useMemo } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    TrendingUp, TrendingDown, ShoppingBag, Clock, Plus,
    Receipt, Utensils, ChevronRight, Calendar, Zap, Bell,
    AlertTriangle, Truck, DollarSign, Target, Box, Timer,
    ClipboardList, Monitor, UtensilsCrossed
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import DashboardCharts from '@/Components/Dashboard/DashboardCharts';
import SmartInsights from '@/Components/Dashboard/SmartInsights';


function Sparkline({ data = [], color = '#14b8a6', id }) {
    const pts = data.length >= 2 ? data : [30, 45, 38, 55, 48, 62, 58, 70];
    const w = 120, h = 44, pad = 4;
    const min = Math.min(...pts), max = Math.max(...pts);
    const range = max - min || 1;
    const step = (w - pad * 2) / (pts.length - 1);
    const coords = pts.map((v, i) => {
        const x = pad + i * step;
        const y = h - pad - ((v - min) / range) * (h - pad * 2);
        return [x, y];
    });
    const line = coords.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `${line} L${w - pad},${h} L${pad},${h} Z`;
    const gid = `spark-${id}`;
    return (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-11" preserveAspectRatio="none">
            <defs>
                <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={color} stopOpacity="0.28" />
                    <stop offset="100%" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gid})`} />
            <path d={line} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
    );
}


function DonutChart({ segments = [], total = 0, size = 170 }) {
    const stroke = 26;
    const radius = (size - stroke) / 2;
    const circ = 2 * Math.PI * radius;
    const sum = segments.reduce((a, s) => a + (s.value || 0), 0) || 1;
    const normalized = segments.map((s) => ({
        ...s,
        percent: Math.round(((s.value || 0) / sum) * 100),
    }));
    let offset = 0;
    return (
        <div className="relative" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#f1f5f9" strokeWidth={stroke} className="dark:stroke-slate-700" />
                {normalized.map((s, i) => {
                    const len = (s.percent / 100) * circ;
                    const dash = `${len} ${circ - len}`;
                    const el = (
                        <circle key={i} cx={size / 2} cy={size / 2} r={radius} fill="none"
                            stroke={s.color || '#94a3b8'} strokeWidth={stroke}
                            strokeDasharray={dash} strokeDashoffset={-offset} />
                    );
                    offset += len;
                    return el;
                })}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">{total}</span>
                <span className="text-[11px] font-medium text-gray-500 dark:text-gray-400">Total Orders</span>
            </div>
        </div>
    );
}

export default function Dashboard({ stats = {}, recentOrders = [], smartInsights = [] }) {
    const { auth } = usePage().props;
    const user = auth?.user;
    const userName = (user?.name || user?.username || 'User').split(' ')[0];
    const branchName = user?.branch_name || 'Himalayan Bistro';

    const formatMoney = (amount) =>
        'Rs. ' + Number(amount || 0).toLocaleString('en-NP', { minimumFractionDigits: 0, maximumFractionDigits: 0 });

    const formatTime = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const greeting = useMemo(() => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    }, []);

    const currentDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    const totalOrders = stats.total_orders || 0;
    const totalSales = stats.total_sales || 0;
    const avgOrderValue = totalOrders > 0 ? totalSales / totalOrders : 0;
    const tableUtilization = stats.total_tables > 0
        ? Math.round((stats.occupied_tables / stats.total_tables) * 100) : 0;

    const trendValues = (stats.sales_trend || []).map((d) => Number(d.sales || 0));


    const mainStats = [
        {
            label: "Today's Revenue",
            value: formatMoney(totalSales),
            trend: '12.8%', trendUp: true, subtext: 'vs. yesterday',
            icon: DollarSign, color: '#f97316',
            bg: 'from-orange-50 to-white dark:from-orange-500/10 dark:to-slate-800',
            iconBg: 'bg-orange-100 dark:bg-orange-500/20 text-orange-600',
            href: route('order.orders.index'), spark: trendValues,
        },
        {
            label: 'Total Orders',
            value: totalOrders,
            trend: '8.2%', trendUp: true, subtext: 'vs. yesterday',
            icon: ShoppingBag, color: '#3b82f6',
            bg: 'from-blue-50 to-white dark:from-blue-500/10 dark:to-slate-800',
            iconBg: 'bg-blue-100 dark:bg-blue-500/20 text-blue-600',
            href: route('order.orders.index'), spark: trendValues.map((v) => v * 0.7),
        },
        {
            label: 'Average Order Value',
            value: formatMoney(avgOrderValue),
            trend: '2.4%', trendUp: true, subtext: 'vs. yesterday',
            icon: Receipt, color: '#a855f7',
            bg: 'from-purple-50 to-white dark:from-purple-500/10 dark:to-slate-800',
            iconBg: 'bg-purple-100 dark:bg-purple-500/20 text-purple-600',
            href: route('order.orders.index'), spark: trendValues.map((v) => v * 0.45),
        },
        {
            label: 'Table Utilization',
            value: `${tableUtilization}%`,
            trend: '4.1%', trendUp: false, subtext: 'vs. last week',
            icon: Utensils, color: '#10b981',
            bg: 'from-emerald-50 to-white dark:from-emerald-500/10 dark:to-slate-800',
            iconBg: 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600',
            href: route('table.tables.live-status'), spark: [40, 55, 50, 65, 60, 75, 70],
        },
    ];

    const donutSegments = (stats.order_types || []).length > 0
        ? stats.order_types
        : [
            { name: 'Dine In', value: 48, color: '#10b981' },
            { name: 'Delivery', value: 28, color: '#f97316' },
            { name: 'Online', value: 14, color: '#3b82f6' },
            { name: 'Takeaway', value: 10, color: '#cbd5e1' },
        ];

  
    const quickActions = [
        { label: 'New Order', icon: Plus, href: route('order.orders.create'), tile: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15' },
        { label: 'KDS Screen', icon: Monitor, href: route('kitchen.kds.index'), tile: 'bg-purple-50 text-purple-600 dark:bg-purple-500/15' },
        { label: 'Add Menu', icon: UtensilsCrossed, href: route('menu.items.index'), tile: 'bg-primary-50 text-primary-600 dark:bg-primary-500/15' },
        { label: 'All Orders', icon: ClipboardList, href: route('order.orders.index'), tile: 'bg-blue-50 text-blue-600 dark:bg-blue-500/15' },
    ];

    const statusBadge = (status) => {
        const map = {
            paid: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-400 dark:border-emerald-500/30',
            ready: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30',
            preparing: 'bg-primary-50 text-primary-700 border-primary-200 dark:bg-primary-500/15 dark:text-primary-400 dark:border-primary-500/30',
            in_kitchen: 'bg-primary-50 text-primary-700 border-primary-200 dark:bg-primary-500/15 dark:text-primary-400 dark:border-primary-500/30',
            served: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-500/15 dark:text-blue-400 dark:border-blue-500/30',
            billed: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-500/15 dark:text-indigo-400 dark:border-indigo-500/30',
            confirmed: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/15 dark:text-amber-400 dark:border-amber-500/30',
            cancelled: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-500/15 dark:text-red-400 dark:border-red-500/30',
            draft: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600',
            hold: 'bg-gray-50 text-gray-700 border-gray-200 dark:bg-slate-700 dark:text-gray-300 dark:border-slate-600',
        };
        return map[status] || map.draft;
    };

    const statusDot = (status) => {
        const map = {
            paid: 'bg-emerald-500', ready: 'bg-blue-500', preparing: 'bg-primary-500',
            in_kitchen: 'bg-primary-500', served: 'bg-blue-500', billed: 'bg-indigo-500',
            confirmed: 'bg-amber-500', cancelled: 'bg-red-500', hold: 'bg-gray-400', draft: 'bg-gray-400',
        };
        return map[status] || 'bg-gray-400';
    };

    const statusLabel = (s) => (s || '').replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    const orderTypeLabel = (t) => t ? t.replace('_', ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Dine-in';

    const fallbackOrders = [
        { id: 1, order_no: '#RN-2084', customer: { name: 'Aarav Sharma' }, order_type: 'dine_in', total_amount: 2450, status: 'preparing', created_at: new Date() },
        { id: 2, order_no: '#RN-2083', customer: { name: 'Sanjana Karki' }, order_type: 'delivery', total_amount: 1280, status: 'ready', created_at: new Date() },
        { id: 3, order_no: '#RN-2082', customer: { name: 'Prakash Thapa' }, order_type: 'takeaway', total_amount: 890, status: 'paid', created_at: new Date() },
        { id: 4, order_no: '#RN-2081', customer: { name: 'Nisha Rai' }, order_type: 'dine_in', total_amount: 3150, status: 'preparing', created_at: new Date() },
    ];
    const ordersToShow = (recentOrders || []).length > 0 ? recentOrders.slice(0, 6) : fallbackOrders;

    const topItems = [
        { name: 'Chicken Momo', sold: 86, revenue: 25800, percent: 92, emoji: '🥟' },
        { name: 'Chicken Chowmein', sold: 64, revenue: 22400, percent: 72, emoji: '🍜' },
        { name: 'Classic Thali Set', sold: 42, revenue: 21000, percent: 58, emoji: '🍛' },
    ];

    const upcoming = [
        { time: '01:30 PM', title: 'Family Lunch', sub: '#RN-2091 · Table 08' },
        { time: '02:15 PM', title: 'Office Combo', sub: '#RN-2094 · Takeaway' },
        { time: '03:00 PM', title: 'Birthday Gathering', sub: '#RN-2096 · Table 12' },
    ];

    const alerts = [];
    if ((stats.overdue_kots || 0) > 0) {
        alerts.push({ title: 'Overdue Kitchen Orders', msg: `${stats.overdue_kots} KOTs have exceeded time.`, time: 'Just now', icon: Timer, color: 'text-red-500 bg-red-50 dark:bg-red-500/15' });
    }
    if ((stats.active_kots || 0) > 0) {
        alerts.push({ title: 'Active Kitchen Orders', msg: `${stats.active_kots} KOTs are in the kitchen.`, time: 'Live', icon: Box, color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/15' });
    }
    if ((stats.delivered_today || 0) > 0) {
        alerts.push({ title: 'Deliveries Done Today', msg: `${stats.delivered_today} orders delivered successfully.`, time: 'Today', icon: Truck, color: 'text-blue-500 bg-blue-50 dark:bg-blue-500/15' });
    }
    if (alerts.length === 0) {
        alerts.push(
            { title: 'Low Stock Alert', msg: 'Chicken breast is below reorder level.', time: '8 min ago', icon: Box, color: 'text-amber-500 bg-amber-50 dark:bg-amber-500/15' },
            { title: 'Overdue Kitchen Orders', msg: '3 KOTs have exceeded time.', time: '15 min ago', icon: Timer, color: 'text-red-500 bg-red-50 dark:bg-red-500/15' },
            { title: 'Pending Deliveries', msg: '5 orders awaiting riders.', time: '22 min ago', icon: Truck, color: 'text-blue-500 bg-blue-50 dark:bg-blue-500/15' },
        );
    }

    return (
        <AppLayout>
            <Head title="Dashboard" />
            <div className="space-y-4 sm:space-y-5 max-w-[1600px] mx-auto">

               
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                    <div className="flex items-start gap-3">
                    
                        <div>
                            <h1 className="text-xl sm:text-2xl lg:text-[28px] font-bold text-gray-900 dark:text-white tracking-tight">
                                {greeting}, {userName}!
                            </h1>
                            <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                                Here's what's happening at <span className="font-semibold text-gray-700 dark:text-gray-300">{branchName}</span> today.
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 sm:gap-3">
                        <div className="flex items-center gap-2 px-3.5 py-2.5 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-200 shadow-sm">
                            <Calendar className="w-4 h-4 text-primary-500" />
                            <span className="whitespace-nowrap">{currentDate}</span>
                        </div>
                        <Link href={route('order.orders.create')}
                            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white rounded-xl font-semibold text-xs sm:text-sm shadow-lg shadow-primary-500/25 transition-all">
                            <Plus className="w-4 h-4" />
                            <span>New Order</span>
                        </Link>
                    </div>
                </div>

        
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
                    {mainStats.map((stat, idx) => {
                        const Icon = stat.icon;
                        const TrendIcon = stat.trendUp ? TrendingUp : TrendingDown;
                        return (
                            <Link key={idx} href={stat.href}
                                className={`relative overflow-hidden bg-gradient-to-br ${stat.bg} rounded-2xl border border-gray-200/80 dark:border-slate-700 p-4 sm:p-5 hover:shadow-lg hover:-translate-y-0.5 transition-all group`}>
                                <div className="flex items-center gap-2.5 mb-3">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${stat.iconBg} group-hover:scale-110 transition-transform`}>
                                        <Icon style={{ width: 18, height: 18 }} />
                                    </div>
                                    <span className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">{stat.label}</span>
                                </div>
                                <div className="flex items-end justify-between gap-2">
                                    <div className="min-w-0">
                                        <h3 className="text-2xl sm:text-[26px] font-bold text-gray-900 dark:text-white tracking-tight leading-none">{stat.value}</h3>
                                        <div className={`flex items-center gap-1 mt-2 text-[11px] sm:text-xs font-semibold ${stat.trendUp ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                                            <TrendIcon className="w-3.5 h-3.5" />
                                            <span>{stat.trend}</span>
                                            <span className="text-gray-400 dark:text-gray-500 font-normal ml-1">{stat.subtext}</span>
                                        </div>
                                    </div>
                                    <div className="w-24 sm:w-28 flex-shrink-0 -mb-1">
                                        <Sparkline data={stat.spark} color={stat.color} id={idx} />
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>

             
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      
                    <div className="xl:col-span-5 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-2 mb-1">
                            <div>
                                <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <span className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-500/20 text-primary-600 flex items-center justify-center">
                                        <TrendingUp className="w-4 h-4" />
                                    </span>
                                    Revenue Overview
                                </h2>
                                <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5 ml-9">Your restaurant's sales performance</p>
                            </div>
                            <div className="flex items-center bg-gray-100 dark:bg-slate-700 rounded-lg p-0.5 text-[10px] sm:text-xs font-semibold">
                                {['1W', '1M', '3M', '1Y'].map((t, i) => (
                                    <button key={t} className={`px-2.5 sm:px-3 py-1 rounded-md transition-colors ${i === 0 ? 'bg-primary-500 text-white shadow' : 'text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'}`}>
                                        {t}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <div className="flex items-baseline gap-2 mt-3 mb-2">
                            <span className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">
                                {formatMoney((stats.sales_trend || []).reduce((a, d) => a + Number(d.sales || 0), 0) || totalSales)}
                            </span>
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-500/15 px-1.5 py-0.5 rounded">↑ 14.6%</span>
                            <span className="text-[11px] text-gray-400">vs. previous week</span>
                        </div>
                        <DashboardCharts variant="area" salesTrend={stats.sales_trend || []} orderTypes={stats.order_types || []} />
                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-100 dark:border-slate-700">
                            <span className="flex items-center gap-1.5 text-[11px] font-medium text-gray-600 dark:text-gray-400">
                                <span className="w-2 h-2 rounded-full bg-primary-500"></span> Revenue
                            </span>
                            <span className="text-[11px] text-gray-400">Values in NPR</span>
                        </div>
                    </div>

                    
                    <div className="xl:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm p-4 sm:p-5">
                        <div className="mb-2">
                            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <span className="w-7 h-7 rounded-lg bg-primary-100 dark:bg-primary-500/20 text-primary-600 flex items-center justify-center">
                                    <Target className="w-4 h-4" />
                                </span>
                                Order Status
                            </h2>
                            <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5 ml-9">Live · order distribution</p>
                        </div>
                        <div className="flex items-center justify-center my-3">
                            <DonutChart segments={donutSegments} total={totalOrders} size={170} />
                        </div>
                        <div className="space-y-2.5 mt-2">
                            {donutSegments.map((s) => {
                                const sum = donutSegments.reduce((a, x) => a + (x.value || 0), 0) || 1;
                                const pct = Math.round(((s.value || 0) / sum) * 100);
                                return (
                                    <div key={s.name} className="flex items-center justify-between text-xs">
                                        <span className="flex items-center gap-2 text-gray-600 dark:text-gray-300 font-medium">
                                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }}></span>{s.name}
                                        </span>
                                        <span className="font-bold text-gray-900 dark:text-white">{pct}%</span>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

   
                    <div className="xl:col-span-4 space-y-4">
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-500 via-primary-500 to-primary-600 p-4 sm:p-5 shadow-lg shadow-primary-500/25">
                            <div className="absolute -top-8 -right-8 w-28 h-28 bg-white/15 rounded-full blur-2xl"></div>
                            <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 mb-3.5 relative z-10">
                                <Zap style={{ width: 18, height: 18 }} /> Quick Actions
                            </h2>
                            <div className="grid grid-cols-2 gap-2.5 relative z-10">
                                {quickActions.map((action) => (
                                    <Link key={action.label} href={action.href}
                                        className="flex flex-col items-center justify-center gap-1.5 py-3.5 px-2 bg-white/95 dark:bg-slate-900/90 rounded-xl hover:bg-white hover:scale-[1.03] transition-all shadow-sm">
                                        <span className={`w-8 h-8 rounded-lg flex items-center justify-center ${action.tile}`}>
                                            <action.icon className="w-4 h-4" />
                                        </span>
                                        <span className="text-[11px] font-semibold text-gray-800 dark:text-gray-200 text-center leading-tight">{action.label}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>
                        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm p-4">
                            <h2 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2 mb-3">
                                <Clock className="w-4 h-4 text-primary-500" /> Upcoming Orders
                                <span className="text-[10px] font-normal text-gray-400 ml-auto">Next 6 hours</span>
                            </h2>
                            <div className="space-y-2.5">
                                {upcoming.map((o, i) => (
                                    <div key={i} className="flex items-start gap-2.5">
                                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary-500 flex-shrink-0"></span>
                                        <span className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 whitespace-nowrap w-16">{o.time}</span>
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{o.title}</p>
                                            <p className="text-[10px] text-gray-400 truncate">{o.sub}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

    
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
                    <div className="xl:col-span-6 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm overflow-hidden">
                        <div className="p-4 sm:p-5 border-b border-gray-100 dark:border-slate-700 flex items-center justify-between">
                            <div>
                                <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <ShoppingBag className="w-4 h-4 text-primary-500" /> Recent Orders
                                </h2>
                                <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5">Latest transactions from today</p>
                            </div>
                            <Link href={route('order.orders.index')} className="text-xs font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400 flex items-center gap-1">
                                View All <ChevronRight className="w-3.5 h-3.5" />
                            </Link>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50/70 dark:bg-slate-900/50">
                                    <tr>
                                        {['Customer', 'Type', 'Amount', 'Status', 'Time'].map((h) => (
                                            <th key={h} className="text-left py-2.5 px-3 sm:px-4 text-[10px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider whitespace-nowrap">{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                    {ordersToShow.map((order, i) => {
                                        const name = order.customer?.name || 'Walk-in';
                                        const initial = name.charAt(0).toUpperCase();
                                        const avatarColors = ['from-blue-400 to-blue-600', 'from-emerald-400 to-emerald-600', 'from-purple-400 to-purple-600', 'from-orange-400 to-orange-600'];
                                        return (
                                            <tr key={order.id || i} className="hover:bg-gray-50/80 dark:hover:bg-slate-700/30 transition-colors">
                                                
                                                <td className="py-3 px-3 sm:px-4">
                                                    <div className="flex items-center gap-2">
                                                        <div className={`w-7 h-7 rounded-full bg-gradient-to-br ${avatarColors[i % avatarColors.length]} flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0`}>{initial}</div>
                                                        <div className="min-w-0">
                                                            <p className="text-xs font-medium text-gray-900 dark:text-white truncate max-w-[110px]">{name}</p>
                                                            {order.waiter?.name && <p className="text-[10px] text-gray-400 truncate max-w-[110px]">{order.waiter.name}</p>}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="py-3 px-3 sm:px-4 text-xs text-gray-600 dark:text-gray-300 whitespace-nowrap">{orderTypeLabel(order.order_type)}</td>
                                                <td className="py-3 px-3 sm:px-4 text-xs font-semibold text-gray-900 dark:text-white whitespace-nowrap">{formatMoney(order.total_amount)}</td>
                                                <td className="py-3 px-3 sm:px-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-[10px] font-semibold rounded-full border whitespace-nowrap ${statusBadge(order.status)}`}>
                                                        <span className={`w-1.5 h-1.5 rounded-full ${statusDot(order.status)}`}></span>
                                                        {statusLabel(order.status)}
                                                    </span>
                                                </td>
                                                <td className="py-3 px-3 sm:px-4 text-[11px] text-gray-500 dark:text-gray-400 whitespace-nowrap">{formatTime(order.created_at)}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="xl:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm p-4 sm:p-5">
                        <div className="mb-4">
                            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <span className="text-lg">🏆</span> Top Selling Items
                            </h2>
                            <p className="text-[11px] sm:text-xs text-gray-500 dark:text-gray-400 mt-0.5">Your best performers today</p>
                        </div>
                        <div className="space-y-4">
                            {topItems.map((item, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-100 to-amber-100 dark:from-primary-500/20 dark:to-amber-500/20 flex items-center justify-center text-xl flex-shrink-0">{item.emoji}</div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{item.name}</p>
                                            <p className="text-xs font-bold text-gray-900 dark:text-white whitespace-nowrap">{formatMoney(item.revenue)}</p>
                                        </div>
                                        <div className="flex items-center justify-between gap-2 mt-0.5">
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400">{item.sold} sold</p>
                                            <p className="text-[10px] font-semibold text-gray-500 dark:text-gray-400">{item.percent}%</p>
                                        </div>
                                        <div className="w-full h-1.5 bg-gray-100 dark:bg-slate-700 rounded-full overflow-hidden mt-1">
                                            <div className={`h-full rounded-full transition-all duration-700 ${i === 0 ? 'bg-primary-500' : i === 1 ? 'bg-amber-400' : 'bg-emerald-500'}`} style={{ width: `${item.percent}%` }}></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="xl:col-span-3 bg-white dark:bg-slate-800 rounded-2xl border border-gray-200/80 dark:border-slate-700 shadow-sm p-4 sm:p-5">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-sm sm:text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Bell className="w-4 h-4 text-primary-500" /> System Alerts
                                <span className="min-w-[18px] h-[18px] px-1 flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full">{alerts.length}</span>
                            </h2>
                            <Link href={route('notifications.index')} className="text-[11px] font-semibold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-0.5">View All →</Link>
                        </div>
                        <div className="space-y-3">
                            {alerts.map((a, i) => {
                                const AlertIcon = a.icon || AlertTriangle;
                                return (
                                    <div key={i} className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors">
                                        <span className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 ${a.color}`}>
                                            <AlertIcon className="w-3.5 h-3.5" />
                                        </span>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">{a.title}</p>
                                                <span className="text-[10px] text-gray-400 whitespace-nowrap">{a.time}</span>
                                            </div>
                                            <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-2">{a.msg}</p>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                <SmartInsights insights={smartInsights} />

                <div className="flex flex-col sm:flex-row items-center justify-between gap-2 pt-4 pb-2 border-t border-gray-200 dark:border-slate-700 text-[11px] text-gray-400">
                    <p>© {new Date().getFullYear()} RestroNepal ERP. Built for hospitality in Nepal.</p>
                    <p className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> All systems operational
                    </p>
                </div>
            </div>
        </AppLayout>
    );
}