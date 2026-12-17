<?php

namespace App\Http\Requests\Menu;

use Illuminate\Foundation\Http\FormRequest;

class ComboMealRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id' => [
                'nullable',
                'exists:branches,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'combo_price' => [
                'required',
                'numeric',
                'min:0',
            ],
            'is_active' => [
                'nullable',
                'boolean',
            ],
            'items' => [
                'nullable',
                'array',
            ],
            'items.*.menu_item_id' => [
                'required_with:items',
                'exists:menu_items,id',
            ],
            'items.*.quantity' => [
                'required_with:items',
                'numeric',
                'min:0.001',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Combo meal name is required.',
            'combo_price.required' => 'Combo price is required.',
            'combo_price.numeric' => 'Combo price must be a number.',
            'items.*.menu_item_id.required_with' => 'Menu item is required.',
            'items.*.quantity.required_with' => 'Quantity is required.',
        ];
    }
}