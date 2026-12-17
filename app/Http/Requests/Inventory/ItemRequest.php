<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('item')?->id;
        $validCategories = array_keys(config('inventory.item_categories', []));

        return [
            'sku' => [
                'required',
                'string',
                'max:100',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'category' => [
                'nullable',
                'string',
                'max:100',
                Rule::in($validCategories),
            ],
            'unit_id' => [
                'nullable',
                'exists:units,id',
            ],
            'reorder_level' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'max_stock_level' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'last_purchase_price' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'average_cost' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'track_expiry' => [
                'nullable',
                'boolean',
            ],
            'is_active' => [
                'nullable',
                'boolean',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'sku.required' => 'SKU is required.',
            'sku.unique' => 'This SKU already exists.',
            'name.required' => 'Item name is required.',
            'category.in' => 'Invalid category selected.',
        ];
    }
}