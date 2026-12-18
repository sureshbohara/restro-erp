<?php

namespace App\Services\Purchase;

use App\Models\Purchase\GoodsReceiveNote;
use App\Models\Purchase\GrnItem;
use App\Services\BaseService;
use App\Services\Concerns\CreatesGoodsReceiptJournalEntry; 
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class GoodsReceiveNoteService extends BaseService
{
    use CreatesGoodsReceiptJournalEntry; 

    protected array $searchable = ['grn_number', 'challan_number'];
    protected array $filterable = ['status', 'store_id', 'purchase_order_id'];
    protected string $defaultSort = 'receive_date';
    protected string $defaultDirection = 'desc';
    protected string $statusColumn = 'status';

    protected function model(): string
    {
        return GoodsReceiveNote::class;
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query();

        if (!empty($filters['search'])) {
            $search = $filters['search'];
            $query->where(function (Builder $q) use ($search) {
                $q->where('grn_number', 'like', "%{$search}%")
                  ->orWhere('challan_number', 'like', "%{$search}%");
            });
        }

        if (isset($filters['status']) && $filters['status'] !== '') {
            $query->where('status', $filters['status']);
        }

        if (isset($filters['store_id']) && $filters['store_id'] !== '') {
            $query->where('store_id', $filters['store_id']);
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)
                     ->paginate($perPage)
                     ->withQueryString();
    }

    public function createGrn(array $data): GoodsReceiveNote
    {
        return DB::transaction(function () use ($data) {
            $grn = GoodsReceiveNote::create([
                'grn_number'        => $data['grn_number'] ?? $this->generateGrnNumber(),
                'purchase_order_id' => $data['purchase_order_id'],
                'store_id'          => $data['store_id'],
                'receive_date'      => $data['receive_date'],
                'challan_number'    => $data['challan_number'] ?? null,
                'remarks'           => $data['remarks'] ?? null,
                'status'            => 'draft',
                'received_by'       => Auth::id(),
            ]);

            foreach ($data['items'] ?? [] as $itemData) {
                GrnItem::create([
                    'grn_id'            => $grn->id,
                    'po_item_id'        => $itemData['po_item_id'],
                    'received_quantity' => $itemData['received_quantity'],
                    'accepted_quantity' => $itemData['accepted_quantity'] ?? $itemData['received_quantity'],
                    'rejected_quantity' => $itemData['rejected_quantity'] ?? 0,
                    'remarks'           => $itemData['remarks'] ?? null,
                ]);
            }

            return $grn->fresh(['items.poItem.item', 'purchaseOrder', 'store']);
        });
    }

    public function approveGrn(GoodsReceiveNote $grn): GoodsReceiveNote
    {
        if ($grn->status !== 'draft') {
            throw new \RuntimeException('Only draft GRNs can be approved.');
        }

        $grn->update(['status' => 'approved']);
        return $grn->fresh();
    }

    public function postGrn(GoodsReceiveNote $grn): GoodsReceiveNote
    {
        return DB::transaction(function () use ($grn) {
            if ($grn->status !== 'approved') {
                throw new \RuntimeException('Only approved GRNs can be posted.');
            }

            $grn->load(['purchaseOrder', 'items.poItem']);

            $purchaseOrderService = app(PurchaseOrderService::class);

            $receivedItems = $grn->items->map(function (GrnItem $grnItem) {
                return [
                    'item_id'     => $grnItem->poItem->item_id,
                    'quantity'    => $grnItem->accepted_quantity,
                    'expiry_date' => null,
                ];
            })->all();

            $purchaseOrderService->receiveOrder(
                $grn->purchaseOrder,
                (int) $grn->store_id,
                $receivedItems
            );

            $totalGrnValue = 0;
            foreach ($grn->items as $grnItem) {
                $totalGrnValue += ($grnItem->accepted_quantity * $grnItem->poItem->unit_price);
            }

       
            if ($totalGrnValue > 0) {
                $this->createGoodsReceiptJournalEntry(
                    reference: $grn,
                    linesConfig: [
                        [
                            'account_code' => config('accounting.procurement.inventory_asset'), 
                            'debit'        => $totalGrnValue,
                            'credit'       => 0,
                            'description'  => "Inventory IN - GRN: {$grn->grn_number}",
                        ],
                        [
                            'account_code' => config('accounting.procurement.payable'), 
                            'debit'        => 0,
                            'credit'       => $totalGrnValue,
                            'description'  => "GRN/IR Clearing - PO: {$grn->purchaseOrder->po_number}",
                        ],
                    ],
                    meta: [
                        'entry_date'  => $grn->receive_date,
                        'description' => "Goods Receive Note posted: {$grn->grn_number} — PO #{$grn->purchaseOrder->po_number}",
                    ]
                );
            }
  
            $grn->update(['status' => 'posted']);
            return $grn->fresh(['items.poItem.item', 'purchaseOrder', 'store']);
        });
    }

    private function generateGrnNumber(): string
    {
        return 'GRN-' . now()->format('Ymd') . '-' . strtoupper(Str::random(6));
    }
}