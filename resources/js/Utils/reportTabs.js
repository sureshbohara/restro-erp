import {
    BarChart3, Calendar, Package, Users,
    Percent, UserCheck, Clock, CreditCard,
    Receipt, TrendingUp, ChefHat,
} from 'lucide-react';

export const salesTabs = [
    { label: 'Overview', href: 'reports.sales.index', icon: BarChart3 },
    { label: 'Daily', href: 'reports.sales.daily', icon: Calendar },
    { label: 'Item-wise', href: 'reports.sales.item-wise', icon: Package },
    { label: 'Waiter-wise', href: 'reports.sales.waiter-wise', icon: Users },
    { label: 'Discount', href: 'reports.sales.discount', icon: Percent },
    { label: 'Customer', href: 'reports.sales.customer', icon: UserCheck },
    { label: 'Hourly', href: 'reports.sales.hourly', icon: Clock },
];

export const inventoryTabs = [
    { label: 'Stock', href: 'reports.inventory.stock', icon: Package },
    { label: 'Wastage', href: 'reports.inventory.wastage', icon: Percent },
    { label: 'Stock Movement', href: 'reports.inventory.stock-movement', icon: TrendingUp },
];

export const financialTabs = [
    { label: 'Profit & Loss', href: 'reports.financial.profit-loss', icon: TrendingUp },
    { label: 'VAT Report', href: 'reports.financial.vat', icon: Receipt },
    { label: 'Payment Methods', href: 'reports.financial.payment-methods', icon: CreditCard },
];

export const staffTabs = [
    { label: 'Performance', href: 'reports.staff.performance', icon: BarChart3 },
    { label: 'Attendance', href: 'reports.staff.attendance', icon: Calendar },
];


export const kitchenTabs = [
    { label: 'Performance', href: 'reports.kitchen.performance', icon: ChefHat },
];