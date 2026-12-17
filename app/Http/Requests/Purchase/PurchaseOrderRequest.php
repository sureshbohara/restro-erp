<?php

namespace App\Http\Requests\Purchase;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class PurchaseOrderRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'po_number' => [
                'nullable',
                'string',
                'max:100',
            ],
            'branch_id' => [
                'nullable',
                'exists:branches,id',
            ],
            'supplier_id' => [
                'required',
                'exists:suppliers,id',
            ],
            'order_date' => [
                'required',
                'date',
            ],
            'expected_delivery_date' => [
                'nullable',
                'date',
                'after_or_equal:order_date',
            ],
            'sub_total' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'vat_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'discount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'total_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            // ⭐ NEW: Tax rate validation
            'tax_rate_id' => [
                'nullable',
                'exists:tax_rates,id',
            ],
            'status' => [
                'nullable',
                Rule::in(['draft', 'approved', 'partial', 'received', 'cancelled']),
            ],
            'approved_by' => [
                'nullable',
                'exists:users,id',
            ],
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.item_id' => [
                'required',
                'exists:items,id',
            ],
            'items.*.quantity' => [
                'required',
                'numeric',
                'min:0.001',
            ],
            'items.*.unit_price' => [
                'required',
                'numeric',
                'min:0',
            ],
            'items.*.total_price' => [
                'nullable',
                'numeric',
                'min:0',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'supplier_id.required' => 'Supplier is required.',
            'supplier_id.exists'   => 'Selected supplier does not exist.',
            'order_date.required'  => 'Order date is required.',
            'tax_rate_id.exists'   => 'Selected tax rate does not exist.',
            'items.required'       => 'At least one item is required.',
            'items.min'            => 'At least one item is required.',
            'items.*.item_id.required' => 'Item is required for each row.',
            'items.*.quantity.required' => 'Quantity is required for each row.',
            'items.*.unit_price.required' => 'Unit price is required for each row.',
        ];
    }
}