<?php

namespace App\Services\Inventory;

use App\Models\Inventory\InventoryBatch;
use App\Models\Inventory\InventoryTransaction;
use App\Models\Inventory\Item;
use App\Models\Inventory\Wastage;
use App\Services\BaseService;
use App\Services\Concerns\CreatesJournalEntry; 
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class WastageService extends BaseService
{
    use CreatesJournalEntry; // ⭐ 2. Trait Use गर्ने

    protected array $filterable = ['branch_id', 'store_id', 'item_id', 'type'];
    protected string $defaultSort = 'wastage_date';
    protected string $defaultDirection = 'desc';

    protected function model(): string
    {
        return Wastage::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['item', 'store']); 

        if (isset($filters['branch_id']) && $filters['branch_id'] !== '') {
            $query->where('branch_id', $filters['branch_id']);
        }

        if (isset($filters['store_id']) && $filters['store_id'] !== '') {
            $query->where('store_id', $filters['store_id']);
        }

        if (isset($filters['item_id']) && $filters['item_id'] !== '') {
            $query->where('item_id', $filters['item_id']);
        }

        if (isset($filters['type']) && $filters['type'] !== '') {
            $query->where('type', $filters['type']);
        }

        if (!empty($filters['date_from'])) {
            $query->where('wastage_date', '>=', $filters['date_from']);
        }

        if (!empty($filters['date_to'])) {
            $query->where('wastage_date', '<=', $filters['date_to']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function createWastage(array $data): Wastage
    {
        return DB::transaction(function () use ($data) {
            $item = Item::findOrFail((int) $data['item_id']);
            $qtyToDeduct = (float) $data['quantity'];
            $batches = InventoryBatch::where('item_id', $data['item_id'])
                ->where('store_id', $data['store_id'])
                ->where('quantity', '>', 0)
                ->orderBy('expiry_date', 'asc')
                ->get();

            $totalAvailable = $batches->sum('quantity');

            if ($totalAvailable < $qtyToDeduct) {
                throw new \RuntimeException(
                    "Insufficient stock for {$item->name} in store. " .
                    "Available: {$totalAvailable}, Requested: {$qtyToDeduct}"
                );
            }

            $firstBatch = null;
            foreach ($batches as $batch) {
                if ($qtyToDeduct <= 0) {
                    break;
                }

                if ($firstBatch === null) {
                    $firstBatch = $batch;
                }

                if ($batch->quantity >= $qtyToDeduct) {
                    $batch->quantity = (float) $batch->quantity - $qtyToDeduct;
                    $qtyToDeduct = 0;
                } else {
                    $qtyToDeduct -= (float) $batch->quantity;
                    $batch->quantity = 0;
                }
                
                $batch->save();
            }

            $unitCost = $firstBatch ? (float) $firstBatch->unit_cost : 0;
            $cost = round((float) $data['quantity'] * $unitCost, 2);

            $wastage = Wastage::create([
                'branch_id'    => $data['branch_id'],
                'store_id'     => $data['store_id'],
                'item_id'      => $data['item_id'],
                'quantity'     => $data['quantity'],
                'cost'         => $cost,
                'type'         => $data['type'] ?? 'wastage',
                'reason'       => $data['reason'] ?? null,
                'wastage_date' => $data['wastage_date'],
                'created_by'   => Auth::id(),
            ]);

            InventoryTransaction::create([
                'transaction_no'   => 'TXN-' . now()->format('YmdHis') . '-' . strtoupper(Str::random(4)),
                'branch_id'        => $data['branch_id'],
                'store_id'         => $data['store_id'],
                'item_id'          => $data['item_id'],
                'type'             => $data['type'] ?? 'wastage',
                'quantity'         => (float) $data['quantity'],
                'unit_cost'        => $unitCost,
                'total_cost'       => $cost,
                'reference_type'   => Wastage::class,
                'reference_id'     => $wastage->id,
                'transaction_date' => $data['wastage_date'],
                'remarks'          => $data['reason'] ?? 'Wastage recorded',
                'created_by'       => Auth::id(),
            ]);

            // ⭐ 3. NEW: Auto Journal Entry for Wastage
            if ($cost > 0) {
                $this->createJournalEntry(
                    reference: $wastage,
                    linesConfig: [
                        [
                            // Debit: Wastage Expense (खर्च बढ्छ)
                            'account_code' => config('accounting.inventory.inventory_shrinkage'), // e.g., '5800'
                            'debit'        => $cost,
                            'credit'       => 0,
                            'description'  => "Wastage Expense - {$item->name}",
                        ],
                        [
                            // Credit: Inventory Asset (गोदामको stock घट्छ)
                            'account_code' => config('accounting.inventory.inventory_asset'), // e.g., '1400'
                            'debit'        => 0,
                            'credit'       => $cost,
                            'description'  => "Inventory Reduction - {$item->name}",
                        ],
                    ],
                    meta: [
                        'entry_date'  => $wastage->wastage_date,
                        'description' => "Wastage recorded: {$item->name} (Qty: {$wastage->quantity}, Cost: Rs. {$cost})",
                    ]
                );
            }

            return $wastage->fresh(['item.unit', 'store', 'creator']);
        });
    }
}