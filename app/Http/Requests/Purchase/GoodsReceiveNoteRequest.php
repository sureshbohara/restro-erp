<?php

namespace App\Http\Requests\Purchase;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class GoodsReceiveNoteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'grn_number' => [
                'required',
                'string',
                'max:100',
                'unique:goods_receive_notes,grn_number',
            ],
            'purchase_order_id' => [
                'required',
                'exists:purchase_orders,id',
            ],
            'store_id' => [
                'required',
                'exists:stores,id',
            ],
            'receive_date' => [
                'required',
                'date',
            ],
            'challan_number' => [
                'nullable',
                'string',
                'max:100',
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'status' => [
                'nullable',
                Rule::in(['draft', 'approved', 'posted']),
            ],
            'received_by' => [
                'nullable',
                'exists:users,id',
            ],
            
     
            'items' => [
                'required',
                'array',
                'min:1',
            ],
            'items.*.po_item_id' => [
                'required',
                'exists:purchase_order_items,id',
            ],
            'items.*.item_id' => [
                'required',
                'exists:items,id',
            ],
            'items.*.received_quantity' => [
                'required',
                'numeric',
                'min:0',
            ],
            'items.*.accepted_quantity' => [
                'required',
                'numeric',
                'min:0',
            ],
            'items.*.rejected_quantity' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'items.*.remarks' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'grn_number.required' => 'GRN number is required.',
            'grn_number.unique' => 'This GRN number already exists.',
            'purchase_order_id.required' => 'Purchase order is required.',
            'purchase_order_id.exists' => 'Selected purchase order does not exist.',
            'store_id.required' => 'Store is required.',
            'store_id.exists' => 'Selected store does not exist.',
            'receive_date.required' => 'Receive date is required.',
            'status.in' => 'Invalid status selected.',
            'items.required' => 'At least one item is required.',
            'items.min' => 'At least one item is required.',
        ];
    }
}