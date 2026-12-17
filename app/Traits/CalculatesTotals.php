<?php

namespace App\Traits;

use App\Models\Master\TaxRate;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

trait CalculatesTotals
{
   
    public function calculateSubTotal(): float
    {
        return (float) $this->items()
            ->where('is_voided', false)
            ->sum('total_price');
    }

    public function getServiceChargePercent(): float
    {
        if ($branch = $this->resolveBranch()) {
            if (isset($branch->service_charge_percent)) {
                return (float) $branch->service_charge_percent;
            }
        }

        return (float) (TaxRate::query()
            ->where('type', 'service_charge')
            ->where('is_active', true)
            ->value('rate') ?? 10);
    }

   
    public function getVatPercent(): float
    {
        if ($branch = $this->resolveBranch()) {
            if (isset($branch->vat_percent)) {
                return (float) $branch->vat_percent;
            }
        }

        return (float) (TaxRate::query()
            ->where('type', 'vat')
            ->where('is_active', true)
            ->value('rate') ?? 13);
    }

 
    public function calculateServiceCharge(): float
    {
        return round(
            ($this->sub_total ?? 0) * ($this->getServiceChargePercent() / 100),
            2
        );
    }

    public function calculateTax(): float
    {
        $base = ($this->sub_total ?? 0) + ($this->service_charge ?? 0);

        return round($base * ($this->getVatPercent() / 100), 2);
    }

 
    public function calculateTotal(): float
    {
        return round(
            ($this->sub_total ?? 0)
            + ($this->service_charge ?? 0)
            + ($this->vat_amount ?? 0)
            - ($this->discount_amount ?? 0),
            2
        );
    }

   
    public function recalculate(): self
    {
        $this->sub_total      = $this->calculateSubTotal();
        $this->service_charge = $this->calculateServiceCharge();
        $this->vat_amount     = $this->calculateTax();
        $this->total_amount   = $this->calculateTotal();

        $paid = (float) ($this->paid_amount ?? 0);

        $this->balance        = max(0, round($this->total_amount - $paid, 2));
        $this->payment_status = $this->resolvePaymentStatus($paid);

        $this->save();

        return $this;
    }


    protected function resolvePaymentStatus(float $paid): string
    {
        if ($paid <= 0) {
            return 'unpaid';
        }

        if ($paid < $this->total_amount) {
            return 'partial';
        }

        return 'paid';
    }

 
    protected function resolveBranch(): ?object
    {
        if ($this->relationLoaded('branch')) {
            return $this->branch;
        }

        if ($this->branch_id) {
            return $this->branch()->first();
        }

        return auth()->user()?->staff?->branch;
    }
}