<?php

namespace App\Models\Branch;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Traits\HasStatus;

use App\Models\Master\Location;
use App\Models\Staff\Staff;
use App\Models\Staff\Shift;
use App\Models\Staff\Tip;
use App\Models\CRM\CustomerFeedback;
use App\Models\Table\Floor;
use App\Models\Table\Table;
use App\Models\Table\Reservation;
use App\Models\Menu\MenuCategory;
use App\Models\Menu\MenuItem;
use App\Models\Menu\PriceList;
use App\Models\Menu\ComboMeal;
use App\Models\Inventory\Store;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Wastage;
use App\Models\Purchase\PurchaseOrder;
use App\Models\Order\Order;
use App\Models\Kitchen\PreparationCounter;
use App\Models\Delivery\DeliveryZone;
use App\Models\Delivery\Rider;
use App\Models\Billing\Invoice;
use App\Models\Billing\Payment;
use App\Models\Billing\CashDrawerSession;
use App\Models\Discount\Discount;
use App\Models\Accounting\JournalEntry;
use App\Models\Accounting\Expense;
use App\Models\Accounting\FinancialPeriod;
use App\Models\Notification\MessageLog;
use App\Models\Notification\Campaign;
use App\Models\Online\QrOrder;
use App\Models\Online\OnlineOrder;
use App\Models\Security\Device;
use App\Models\Security\AuditTrail;

class Branch extends Model
{
    use HasFactory, HasStatus;

    protected $fillable = [
        'name', 'code', 'type', 'parent_id', 'phone', 'email', 'address',
        'location_id', 'pan_vat_no', 'service_charge_percent', 'vat_percent', 'status','receipt_footer','printer_ip',
    ];

    protected $casts = [
        'service_charge_percent' => 'decimal:2',
        'vat_percent' => 'decimal:2',
    ];

    public function parent()
    {
        return $this->belongsTo(Branch::class, 'parent_id');
    }

    public function children()
    {
        return $this->hasMany(Branch::class, 'parent_id');
    }

    public function location()
    {
        return $this->belongsTo(Location::class);
    }



    public function staff()
    {
        return $this->hasMany(Staff::class);
    }

    public function shifts()
    {
        return $this->hasMany(Shift::class);
    }

    public function tips()
    {
        return $this->hasMany(Tip::class);
    }

    public function customerFeedbacks()
    {
        return $this->hasMany(CustomerFeedback::class);
    }

    public function floors()
    {
        return $this->hasMany(Floor::class);
    }

    public function tables()
    {
        return $this->hasMany(Table::class);
    }

    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function menuCategories()
    {
        return $this->hasMany(MenuCategory::class);
    }

    public function menuItems()
    {
        return $this->hasMany(MenuItem::class);
    }

    public function priceLists()
    {
        return $this->hasMany(PriceList::class);
    }

    public function comboMeals()
    {
        return $this->hasMany(ComboMeal::class);
    }

    public function stores()
    {
        return $this->hasMany(Store::class);
    }

    public function inventoryTransactions()
    {
        return $this->hasMany(InventoryTransaction::class);
    }

    public function wastages()
    {
        return $this->hasMany(Wastage::class);
    }

    public function purchaseOrders()
    {
        return $this->hasMany(PurchaseOrder::class);
    }

    public function orders()
    {
        return $this->hasMany(Order::class);
    }

    public function preparationCounters()
    {
        return $this->hasMany(PreparationCounter::class);
    }

    public function deliveryZones()
    {
        return $this->hasMany(DeliveryZone::class);
    }

    public function riders()
    {
        return $this->hasMany(Rider::class);
    }

    public function invoices()
    {
        return $this->hasMany(Invoice::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function cashDrawerSessions()
    {
        return $this->hasMany(CashDrawerSession::class);
    }

    public function discounts()
    {
        return $this->hasMany(Discount::class);
    }

    public function journalEntries()
    {
        return $this->hasMany(JournalEntry::class);
    }

    public function expenses()
    {
        return $this->hasMany(Expense::class);
    }

    public function financialPeriods()
    {
        return $this->hasMany(FinancialPeriod::class);
    }

    public function messageLogs()
    {
        return $this->hasMany(MessageLog::class);
    }

    public function campaigns()
    {
        return $this->hasMany(Campaign::class);
    }

    public function qrOrders()
    {
        return $this->hasMany(QrOrder::class);
    }

    public function onlineOrders()
    {
        return $this->hasMany(OnlineOrder::class);
    }


    public function auditTrails(){
        return $this->hasMany(AuditTrail::class);
    }



    public function devices()
    {
        return $this->hasMany(Device::class);
    }

    public function isFranchise(): bool
    {
        return $this->type === 'franchise';
    }

    public function totalSales(?string $from = null, ?string $to = null): float
    {
        return $this->orders()
            ->where('status', 'paid')
            ->when($from, fn($q) => $q->whereDate('paid_at', '>=', $from))
            ->when($to, fn($q) => $q->whereDate('paid_at', '<=', $to))
            ->sum('total_amount');
    }

  
  
}