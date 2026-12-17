import {
  LayoutDashboard, Building2, Users, FileText, ArrowLeftRight, MapPin, Layers, UserCheck, Handshake, PhoneCall, FileSpreadsheet, ShoppingCart, PackageCheck, DollarSign, Receipt, CreditCard, Wallet, Settings, ShieldCheck, Bell, Calendar, Banknote, Hash, Percent, Clock, History, FolderTree, UserCog, Shield, FileCheck, Package, Store, CalendarDays, Database, Warehouse, ShoppingBag, CheckCircle, Wallet2, TrendingUp, ReceiptText, BarChart3, BookOpen, Scale, ChefHat, UtensilsCrossed, QrCode, Truck, AlertTriangle, Monitor, MessageSquare, Megaphone,
} from 'lucide-react';

export const menuItems = [
  {
    name: 'Dashboard',
    href: 'dashboard.index', 
    icon: LayoutDashboard,
    permission: 'view_dashboard',
  },
  {
    name: 'POS & Orders',
    icon: ShoppingCart,
    permission: 'view_orders',
    children: [
      { name: 'New Order (POS)', href: 'order.orders.create', icon: ShoppingBag, permission: 'create_orders' },
      { name: 'All Orders', href: 'order.orders.index', icon: FileText, permission: 'view_orders' },
      { name: 'Order Transfers', href: 'order.order-transfers.index', icon: ArrowLeftRight, permission: 'view_orders' },
    ],
  },
   {
    name: 'Kitchen (KDS)',
    icon: ChefHat,
    permission: 'view_kitchen',
    children: [
      { 
        name: 'Kitchen Display', 
        href: 'kitchen.kds.index', 
        icon: Monitor, 
        permission: 'view_kitchen' 
      },
      { 
        name: 'Preparation Counters', 
        href: 'kitchen.preparation-counters.index', 
        icon: Layers, 
        permission: 'view_kitchen' 
      },
      { 
        name: 'Kitchen Orders (KOT)', 
        href: 'kitchen.kitchen-orders.index', 
        icon: FileCheck, 
        permission: 'view_kitchen' 
      },
    ],
  },
  {
    name: 'Tables & Reservations',
    icon: UtensilsCrossed,
    permission: 'view_tables',
    children: [
      { name: 'Live Table Status', href: 'table.tables.live-status', icon: CheckCircle, permission: 'view_tables' },
      { name: 'Manage Tables', href: 'table.tables.index', icon: Hash, permission: 'view_tables' },
      { name: 'Reservations', href: 'table.reservations.index', icon: Calendar, permission: 'view_tables' },
      { name: 'Table Assignments', href: 'table.table-assignments.index', icon: UserCheck, permission: 'view_tables' },
    ],
  },
  {
    name: 'Menu Management',
    icon: BookOpen,
    permission: 'view_menu',
    children: [
      { name: 'Menu Items', href: 'menu.items.index', icon: ShoppingBag, permission: 'view_menu' },
      { name: 'Categories', href: 'menu.categories.index', icon: FolderTree, permission: 'view_menu' },
      { name: 'Modifiers & Add-ons', href: 'menu.modifier-groups.index', icon: Layers, permission: 'view_menu' },
      { name: 'Price Lists', href: 'menu.price-lists.index', icon: ReceiptText, permission: 'view_menu' },
      { name: 'Combo Meals', href: 'menu.combo-meals.index', icon: Package, permission: 'view_menu' },
    ],
  },
  {
   name: 'Inventory & Recipe',
      icon: Warehouse,
      permission: 'view_inventory',
      children: [
          { name: 'Stock Overview', href: 'inventory.transactions.stock', icon: Package, permission: 'view_inventory' },
          { name: 'Raw Materials (Items)', href: 'inventory.items.index', icon: ShoppingBag, permission: 'view_inventory' },
          { name: 'Stores / Warehouses', href: 'inventory.stores.index', icon: Building2, permission: 'view_inventory' },
          { name: 'Stock Transfers', href: 'inventory.stock-transfers.index', icon: ArrowLeftRight, permission: 'view_inventory' },
          { name: 'Transactions', href: 'inventory.transactions.index', icon: FileText },
          { name: 'Stock Adjustments', href: 'inventory.stock-adjustments.index', icon: FileCheck, permission: 'view_inventory' },
          { name: 'Wastage / Damage', href: 'inventory.wastages.index', icon: AlertTriangle, permission: 'view_inventory' },
          { name: 'Recipes & Costing', href: 'recipe.recipes.index', icon: FileSpreadsheet, permission: 'view_inventory' },
      ],
  },
  {
    name: 'CRM (Customers)',
    icon: Handshake,
    permission: 'view_crm',
    children: [
      { name: 'Customers', href: 'crm.customers.index', icon: Users, permission: 'view_customers' },
      { name: 'Membership Tiers', href: 'crm.membership-tiers.index', icon: Shield, permission: 'view_customers' },
      { name: 'Loyalty Points', href: 'crm.loyalty-points.index', icon: TrendingUp, permission: 'view_customers' },
      { name: 'Wallet Transactions', href: 'crm.wallet-transactions.index', icon: Wallet2, permission: 'view_customers' },
      { name: 'Customer Feedback', href: 'crm.customer-feedbacks.index', icon: PhoneCall, permission: 'view_customers' },
    ],
  },
  {
    name: 'Billing & Finance',
    icon: DollarSign,
    permission: 'view_billing',
    children: [
      { name: 'Invoices', href: 'billing.invoices.index', icon: Receipt, permission: 'view_invoices' },
      { name: 'Payments', href: 'billing.payments.index', icon: CreditCard, permission: 'view_payments' },
      { name: 'Refunds', href: 'billing.refunds.index', icon: ArrowLeftRight, permission: 'view_payments' },
      { name: 'Cash Drawer Sessions', href: 'billing.cash-drawer-sessions.index', icon: Wallet, permission: 'view_billing' },
    ],
  },
  {
    name: 'Delivery & Online',
    icon: Truck,
    permission: 'view_delivery',
    children: [
      { name: 'Active Deliveries', href: 'delivery.deliveries.index', icon: Truck, permission: 'view_delivery' },
      { name: 'Delivery Zones', href: 'delivery.zones.index', icon: MapPin, permission: 'view_delivery' },
      { name: 'Riders', href: 'delivery.riders.index', icon: UserCheck, permission: 'view_delivery' },
      { name: 'Online / QR Orders', href: 'online.online-orders.index', icon: QrCode, permission: 'view_online' },
      { name: 'Scheduled Orders', href: 'online.scheduled-orders.index', icon: CalendarDays, permission: 'view_online' },
    ],
  },
  {
    name: 'Purchase & Suppliers',
    icon: ShoppingCart,
    permission: 'view_purchase',
    children: [
      { name: 'Suppliers', href: 'purchase.suppliers.index', icon: Store, permission: 'view_suppliers' },
      { name: 'Purchase Orders', href: 'purchase.purchase-orders.index', icon: FileText, permission: 'view_purchase_orders' },
      { name: 'Goods Receipts (GRN)', href: 'purchase.grns.index', icon: PackageCheck, permission: 'view_goods_receipts' },
    ],
  },
   {
      name: 'Reports & Analytics',
      icon: BarChart3,
      permission: 'view_reports',
      children: [
          { name: 'Sales Reports', href: 'reports.sales.index', icon: TrendingUp, permission: 'view_reports' },
          { name: 'Inventory Report', href: 'reports.inventory.stock', icon: Warehouse, permission: 'view_reports' },
          { name: 'Financial Report', href: 'reports.financial.profit-loss', icon: ReceiptText, permission: 'view_reports' },
          { name: 'Staff Report', href: 'reports.staff.performance', icon: UserCheck, permission: 'view_reports' },
          { name: 'Kitchen Report', href: 'reports.kitchen.performance', icon: ChefHat, permission: 'view_reports' },
          { name: 'Delivery Report', href: 'reports.delivery.performance', icon: Truck, permission: 'view_reports' },
      ],
  },
  {
    name: 'Organization & HR',
    icon: Building2,
    permission: 'view_organization',
    children: [
      { name: 'Branches', href: 'branch.branches.index', icon: MapPin, permission: 'view_branches' },
      { name: 'Staff / Employees', href: 'staff.staff.index', icon: Users, permission: 'view_employees' },
      { name: 'Shifts', href: 'staff.shifts.index', icon: Clock, permission: 'view_shifts' },
      { name: 'Shift Schedule', href: 'staff.staff-shifts.index', icon: Calendar, permission: 'view_shifts' },
      { name: 'Attendance', href: 'staff.attendances.index', icon: CheckCircle, permission: 'view_attendance' },
      { name: 'Payroll', href: 'staff.payrolls.index', icon: Banknote, permission: 'view_payroll' },
    ],
  },
  {
    name: 'Master Data',
    icon: Database,
    permission: 'view_master_data',
    children: [
      { name: 'Tax Rates', href: 'master.tax-rates.index', icon: Percent, permission: 'view_tax_rates' },
      { name: 'Payment Methods', href: 'master.payment-methods.index', icon: CreditCard, permission: 'view_payment_methods' },
      { name: 'Currencies', href: 'master.currencies.index', icon: DollarSign, permission: 'view_currencies' },
      { name: 'Units of Measurement', href: 'master.units.index', icon: Scale, permission: 'view_units' },
      { name: 'Locations', href: 'master.locations.index', icon: MapPin, permission: 'view_locations' },
      { name: 'Number Sequences', href: 'master.number-sequences.index', icon: Hash, permission: 'view_number_sequences' },
      { name: 'System Settings', href: 'master.settings.index', icon: Settings, permission: 'manage_settings' },
    ],
  },
  {
    name: 'System & Security',
    icon: Settings,
    permission: 'view_system',
    children: [
      { name: 'Users & Roles', href: 'users.index', icon: UserCog, permission: 'manage_users' },
      { name: 'Permissions', href: 'roles.index', icon: ShieldCheck, permission: 'manage_roles' },
      { name: 'Audit Trail', href: 'audit.logs.index', icon: History, permission: 'view_audit_logs' },
      { name: 'Login History', href: 'login-history.index', icon: Clock, permission: 'view_login_history' },
      { name: 'Devices', href: 'system.devices.index', icon: Monitor, permission: 'view_devices' },
      { name: 'In-App Notifications', href: 'notifications.index', icon: Bell, permission: 'view_notifications' },
      { name: 'Message Logs', href: 'notifications.message-logs.index', icon: MessageSquare, permission: 'view_notifications' },
      { name: 'Campaigns', href: 'notifications.campaigns.index', icon: Megaphone, permission: 'view_notifications' },
    ],
  },
];