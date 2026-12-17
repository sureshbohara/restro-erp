<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;

class InventoryBatchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'item_id' => [
                'required',
                'exists:items,id',
            ],
            'store_id' => [
                'required',
                'exists:stores,id',
            ],
            'batch_no' => [
                'nullable',
                'string',
                'max:100',
            ],
            'expiry_date' => [
                'nullable',
                'date',
            ],
            'quantity' => [
                'required',
                'numeric',
                'min:0',
            ],
            'unit_cost' => [
                'nullable',
                'numeric',
                'min:0',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'item_id.required' => 'Item is required.',
            'store_id.required' => 'Store is required.',
            'quantity.required' => 'Quantity is required.',
            'quantity.numeric' => 'Quantity must be a number.',
            'quantity.min' => 'Quantity cannot be negative.',
        ];
    }
}