<?php

namespace App\Http\Requests\Menu;

use Illuminate\Foundation\Http\FormRequest;

class PriceListRequest extends FormRequest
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
                'max:100',
            ],
            'type' => [
                'nullable',
                'string',
                'max:50',
            ],
            'start_time' => [
                'nullable',
                'date_format:H:i',
            ],
            'end_time' => [
                'nullable',
                'date_format:H:i',
            ],
            'valid_from' => [
                'nullable',
                'date',
            ],
            'valid_to' => [
                'nullable',
                'date',
                'after_or_equal:valid_from',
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
            'items.*.price' => [
                'required_with:items',
                'numeric',
                'min:0',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Price list name is required.',
            'valid_to.after_or_equal' => 'Valid to date must be after or equal to valid from date.',
            'items.*.menu_item_id.required_with' => 'Menu item is required.',
            'items.*.price.required_with' => 'Price is required.',
        ];
    }
}