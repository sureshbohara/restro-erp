# RestroNepal - Restaurant Management ERP

A comprehensive, multi-tenant, and highly scalable Restaurant Management System (RMS) built specifically for restaurants, cafes, cloud kitchens, and food chains. Designed to seamlessly manage Orders, Kitchen, Tables, Inventory, Billing, CRM, Staff, and Analytics.

![Laravel](https://img.shields.io/badge/Laravel-11.x-FF2D20?style=for-the-badge&logo=laravel)
![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4.x-38B2AC?style=for-the-badge&logo=tailwind-css)
![PHP](https://img.shields.io/badge/PHP-8.2+-777BB4?style=for-the-badge&logo=php)
![Inertia](https://img.shields.io/badge/Inertia.js-9553E9?style=for-the-badge&logo=inertia)

---

##  Tech Stack

- **Backend:** Laravel 11 (PHP 8.2+) with strict OOP, Service Layer Pattern, and MVC architecture.
- **Frontend:** React 18, Inertia.js, Tailwind CSS 4, Vite.
- **Database:** SQLite (Local Demo) / MySQL or PostgreSQL (Production).
- **State Management:** Inertia.js (SPA-like experience without API complexity).
- **UI/UX:** Lucide React Icons, Dark/Light Mode Support, Fully Responsive Design.
- **Background Jobs:** Laravel Queues & Scheduler (Supervisor/Cron).

---

## Complete Feature List

###  1. Dashboard & Analytics
- **Real-time Dashboard:** Today's Revenue, Total Orders, Avg Order Value, Table Utilization.
- **Revenue Overview:** 7-day sales trend with interactive bar charts.
- **Order Status Distribution:** Live breakdown of Confirmed, In Kitchen, Ready, Served, Paid.
- **Recent Orders Table:** Latest 8 transactions with customer, waiter, amount, status, time.
- **Quick Actions:** Fast navigation to New Order, KDS Screen, Deliveries, Live Tables, Online Orders.
- **Today's Summary Card:** Revenue, Orders, Tables, Deliveries at a glance.
- **Top Selling Items:** Today's best performers with revenue breakdown.
- **Upcoming Scheduled Orders:** Next 6 hours of scheduled orders.
- **System Alerts:** Low Stock, Overdue KOTs, Pending Deliveries.

###  2. POS & Orders
- **New Order (POS):** Create dine-in, takeaway, delivery, online, and scheduled orders.
- **All Orders:** Complete order history with filters (status, search, date).
- **Order Transfers:** Transfer items between tables/orders.
- **Order Status Workflow:** Draft → Hold → Confirmed → In Kitchen → Ready → Served → Billed → Paid → Cancelled.
- **Order Types:** Dine-in, Takeaway, Delivery, Online, Scheduled.
- **Customer & Waiter Assignment:** Link orders to customers and staff.
- **Table Assignment:** Auto-assign tables for dine-in orders.
- **Order Notes & Special Instructions:** Per-item and per-order notes.

###  3. Kitchen (KDS)
- **Kitchen Display System (KDS):** Live ticket view for kitchen staff.
- **Preparation Counters:** Multiple kitchen stations (Grill, Pizza, Drinks, etc.).
- **Kitchen Orders (KOT):** Auto-generated from orders based on menu item counters.
- **KOT Workflow:** Pending → Preparing → Ready → Served → Cancelled.
- **Item Bumping:** Mark individual items as ready.
- **SLA Timers:** Visual indicators for on-time, approaching, and overdue orders.
- **Priority Management:** Rush order flagging.
- **Bulk Actions:** Mark all ready, start preparing, mark served.
- **Kitchen Performance Reports:** KOT stats by counter, avg preparation time.

###  4. Tables & Reservations
- **Live Table Status:** Real-time floor plan with table status (Available, Occupied, Reserved, Cleaning).
- **Manage Tables:** Create/edit tables with capacity, floor, section, QR code.
- **Virtual Tables:** Support for takeaway/delivery orders.
- **Reservations:** Book tables with date, time, guest count, customer info.
- **Reservation Workflow:** Pending → Confirmed → Seated → Cancelled → No Show.
- **Table Assignments:** Assign staff to tables for shifts.
- **Floor & Section Management:** Organize tables by floor and section.
- **Click-to-Update Status:** Click any table to change status instantly.

###  5. Menu Management
- **Menu Items:** Full CRUD with SKU, price, cost price, tax, prep time, images.
- **Categories:** Hierarchical menu categories with parent-child support.
- **Item Variants:** Small/Medium/Large with different prices.
- **Modifier Groups:** Spice Level, Add-ons with min/max selection rules.
- **Modifiers:** Individual modifier options with pricing.
- **Price Lists:** Multiple pricing (Dine-in, Delivery, Happy Hour, Seasonal).
- **Combo Meals:** Bundle items with combo pricing.
- **Stock Tracking:** In-stock/Out-of-stock toggle per item.

###  6. Recipe & Costing
- **Recipes:** Link menu items to inventory ingredients with quantities.
- **Recipe Ingredients:** Exact quantities and units for each ingredient.
- **Sub-Recipes:** Nested recipes (e.g., sauce used in multiple dishes).
- **Recipe Variations:** Price and cost adjustments for variations.
- **Cost Calculation:** Auto-calculate cost per portion from ingredients.
- **Yield Management:** Track recipe yield quantity and unit.

###  7. Inventory & Stock
- **Stock Overview:** Real-time stock levels across all stores.
- **Raw Materials (Items):** Complete item master with SKU, category, reorder level.
- **Stores/Warehouses:** Multiple storage locations (Main, Kitchen, Bar).
- **Inventory Batches:** Batch tracking with expiry dates and unit costs.
- **Stock Transfers:** Move stock between stores with approval workflow.
- **Transactions:** Complete audit trail of all stock movements.
- **Stock Adjustments:** Physical count adjustments with approval.
- **Wastage/Damage:** Track wastage with type (wastage, damage, expired) and cost.
- **Low Stock Alerts:** Automatic alerts when stock falls below reorder level.
- **Inventory Reports:** Stock levels, wastage analysis, export to CSV.

###  8. Purchase & Suppliers
- **Suppliers:** Complete supplier directory with contact, bank, PAN/VAT details.
- **Purchase Orders:** Full procurement workflow (Draft → Approved → Partial → Received → Cancelled).
- **Purchase Order Items:** Line items with quantity, unit price, received quantity.
- **Goods Receipt Notes (GRN):** Receive goods against POs with acceptance/rejection.
- **GRN Items:** Track received, accepted, and rejected quantities per item.
- **Challan Tracking:** Link supplier challan numbers to receipts.

###  9. CRM (Customers)
- **Customer Directory:** Complete customer profiles with contact, DOB, anniversary.
- **Membership Tiers:** Bronze, Silver, Gold with min spend, discount %, points multiplier.
- **Loyalty Points:** Earn and redeem points with ledger tracking.
- **Wallet Transactions:** Customer wallet with credit/debit transactions.
- **Customer Feedback:** Rating, comments, type (complaint/compliment/suggestion).
- **Customer Segmentation:** New, Regular, VIP, Inactive segments.
- **Preferences Tracking:** Store customer preferences and notes.

###  10. Billing & Finance
- **Invoices:** Auto-generated from orders with VAT, service charge, round-off.
- **Invoice Items:** Line items with quantity, unit price, discount, tax.
- **Payments:** Multiple payment methods (Cash, Card, Fonepay, NepalPay, QR).
- **Payment References:** Transaction IDs, cheque numbers, gateway details.
- **Refunds:** Full/partial refunds with approval workflow.
- **Cash Drawer Sessions:** Open/close cash drawers with balance tracking.
- **Invoice Status:** Draft → Issued → Partially Paid → Paid → Refunded → Cancelled.

###  11. Delivery & Online
- **Active Deliveries:** Real-time delivery tracking (Pending → Assigned → Picked → On Way → Delivered).
- **Delivery Zones:** Zone-based delivery charges and minimum order amounts.
- **Riders:** Rider management with vehicle, status (Available, Busy, Offline).
- **Online Orders:** Integration with website/app and third-party (Foodmandu, Pathao).
- **QR Orders:** Self-ordering via QR codes on tables.
- **Scheduled Orders:** Future-dated orders with auto-processing.
- **Delivery Performance Reports:** Rider stats, delivery count, success rate.

###  12. Discounts & Promotions
- **Discount Schemes:** Percent, Fixed, BOGO discounts for orders/items/categories.
- **Coupons/Promo Codes:** Unique codes with usage limits and validity periods.
- **Coupon Redemptions:** Track coupon usage per customer and order.
- **Discount Approvals:** Workflow for manager approval of large discounts.
- **Time-based Discounts:** Happy hour and seasonal pricing.

###  13. Accounting & Finance
- **Chart of Accounts:** Hierarchical account structure (Assets, Liabilities, Equity, Income, Expense) with active/inactive toggles.
- **Auto-Journal Entry Engine:** 100% automated double-entry accounting triggered by business events:
  - **Procurement (GRN):** Debit Inventory Asset / Credit Accounts Payable.
  - **Sales (Invoices):** Debit Cash/Receivable / Credit Sales Revenue + VAT Payable + Service Charge.
  - **Inventory (Wastage/Adjustment):** Debit Wastage Expense / Credit Inventory Asset (and vice-versa for overage).
  - **HR (Payroll):** Debit Salary Expense / Credit Cash or Bank Account.
- **Journal Entries:** Manual and auto-generated entries with strict debit/credit balancing and reference tracking.
- **Opening Balances:** Setup initial Customer (Receivable) and Supplier (Payable) balances before going live.
- **Expense Management:** Categorized expense tracking with Draft → Approved → Paid workflow.
- **Financial Periods:** Open/close accounting periods to prevent posting entries to closed months/years.
- **Configurable Account Mapping:** Dynamic GL account mapping via `config/accounting.php` for multi-branch flexibility.

###  14. Notifications & Campaigns
- **In-App Notifications:** Real-time alerts for orders, approvals, deadlines.
- **Notification Priorities:** Info, Success, Warning, Danger levels.
- **Mark as Read:** Individual and bulk mark-as-read functionality.
- **Message Logs:** Track all SMS/Email/WhatsApp sends with status.
- **Campaigns:** Create and send marketing campaigns (SMS, Email, WhatsApp).
- **Campaign Status:** Draft → Scheduled → Sent → Cancelled.

###  15. Organization & HR
- **Branches:** Multi-branch support with settings, PAN/VAT, printer IP.
- **Staff/Employees:** Complete employee lifecycle with documents.
- **Shifts:** Define shift timings and assign to staff.
- **Shift Schedule:** Daily shift assignments.
- **Attendance:** Daily check-in/check-out with status (Present, Absent, Late, Half Day, Leave).
- **Payroll:** Monthly salary calculation with allowances, commission, tips, deductions.
- **Tips Tracking:** Record and distribute tips per order.

###  16. Master Data
- **Tax Rates:** VAT, Service Charge, Other taxes with percentage rates.
- **Payment Methods:** Cash, Card, Fonepay, NepalPay, QR with reference requirements.
- **Currencies:** Multi-currency support with exchange rates.
- **Units of Measurement:** PCS, KG, G, L, ML, Box, Dozen, Pack.
- **Locations:** Province/District/Municipality hierarchy for Nepal.
- **Number Sequences:** Auto-numbering for invoices, orders, KOTs.
- **System Settings:** Global configuration for the entire system.

###  17. System & Security
- **Users & Roles:** Complete user management with role assignment.
- **Permissions:** Granular permission system (view, create, edit, delete, export, approve).
- **Audit Trails:** Track all changes with old/new values, IP address, timestamps.
- **Login History:** Track user login sessions.
- **Devices:** Register POS, KDS, Printer, Tablet devices.
- **In-App Notifications:** Manage notification preferences.
- **Message Logs:** View all sent messages.
- **Campaigns:** Manage marketing campaigns.

###  18. Global Search
- **Command Palette:** `Cmd/Ctrl + K` to search across the entire system.
- **Multi-Module Search:** Orders, Customers, Invoices, Staff, Menu Items, Tables, KOTs, Deliveries.
- **Recent Searches:** Saved in localStorage for quick access.
- **Popular Searches:** Quick-access chips for common searches.
- **Keyboard Navigation:** Arrow keys + Enter to navigate and select.

###  19. Reports & Analytics
- **Accounting Reports Hub:** Centralized dashboard for all financial reporting with quick-access cards.
- **Trial Balance:** Real-time debit/credit balance verification across all active accounts.
- **Profit & Loss (P&L):** Revenue vs. Expenses breakdown with Net Profit/Loss calculation.
- **Balance Sheet:** Snapshot of Assets, Liabilities, and Equity at any given date.
- **General Ledger:** Detailed transaction history and running balance for any specific GL account.
- **Account Statements:** Customer (Receivable) and Supplier (Payable) sub-ledgers with opening balance tracking.
- **Sales Reports:** Overview, Daily, Item-wise, Waiter-wise, Discount, and Customer reports with CSV export.
- **Inventory Reports:** Real-time stock levels, low-stock alerts, wastage analysis, and stock movement logs.
- **Staff Reports:** Performance (sales per waiter) and monthly attendance summaries.
- **Kitchen & Delivery Reports:** KOT preparation times by counter and rider delivery success rates.

---

##  Complete Database Schema

### Master Data
`tax_rates`, `payment_methods`, `currencies`, `units`, `number_sequences`, `settings`, `locations`

### Branch Management
`branches`, `branch_settings`

### Staff & HR
`staff`, `shifts`, `staff_shifts`, `attendances`, `payrolls`, `tips`

### CRM (Customers)
`customers`, `membership_tiers`, `loyalty_points`, `wallet_transactions`, `customer_feedbacks`

### Tables & Reservations
`floors`, `sections`, `tables`, `reservations`, `table_assignments`

### Menu Management
`menu_categories`, `menu_items`, `menu_item_variants`, `modifier_groups`, `modifiers`, `menu_item_modifier_group`, `price_lists`, `price_list_items`, `combo_meals`, `combo_meal_items`

### Recipe & Costing
`recipes`, `recipe_ingredients`, `sub_recipes`, `recipe_variations`

### Inventory & Stock
`stores`, `items`, `inventory_batches`, `inventory_transactions`, `stock_transfers`, `stock_transfer_items`, `stock_adjustments`, `stock_adjustment_items`, `wastages`

### Purchase & Suppliers
`suppliers`, `purchase_orders`, `purchase_order_items`, `goods_receive_notes`, `grn_items`

### Orders
`orders`, `order_items`, `order_item_modifiers`, `order_transfers`

### Kitchen (KDS)
`preparation_counters`, `kitchen_orders`, `kitchen_order_items`

### Delivery
`delivery_zones`, `riders`, `deliveries`

### Billing & Finance
`invoices`, `invoice_items`, `payments`, `refunds`, `cash_drawer_sessions`

### Discounts & Promotions
`discounts`, `coupons`, `coupon_redemptions`, `discount_approvals`

### Accounting
`account_groups`, `accounts`, `journal_entries`, `journal_entry_lines`, `expense_categories`, `expenses`, `financial_periods`

### Notifications
`notifications`, `message_logs`, `campaigns`

### Online Orders
`qr_orders`, `online_orders`, `scheduled_orders`

### Security & Audit
`activity_logs`, `audit_trails`, `devices`

### Accounting
`account_groups`, `accounts`, `journal_entries`, `journal_entry_lines`, `expense_categories`, `expenses`, `financial_periods`, `opening_balances`

---

##  Architecture Highlights

- **Service Layer Pattern:** Business logic decoupled from Controllers (e.g., `KitchenOrderService`, `TableService`, `InventoryReportService`).
- **Database Transactions:** Critical operations wrapped in `DB::transaction()` for data integrity.
- **Eloquent Optimization:** Heavy use of Eager Loading (`with()`) to prevent N+1 queries.
- **Form Requests:** Strict, centralized validation for all incoming data.
- **Reusable UI Components:** Modular React components (`ReportTabs`, `GlobalSearchModal`, `Button`, `Modal`).
- **Permission-Based Access:** RBAC with `view_*`, `create_*`, `edit_*`, `delete_*` permissions.
- **Super Admin Bypass:** Wildcard `'*'` permission for super admins.
- **Multi-Tenancy:** Branch-level data isolation using `branch_id` foreign keys.
- **Automated Double-Entry Accounting:** Reusable Trait-based Journal Entry generation ensuring 100% balanced ledgers across all modules (Sales, Inventory, HR, Procurement) without manual data entry.

---

##  Installation & Local Setup

### 1. Prerequisites
- PHP 8.2+ & Composer
- Node.js 18+ & NPM
- SQLite or MySQL
- XAMPP (for local development)