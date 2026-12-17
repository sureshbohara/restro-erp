<?php

namespace App\Http\Requests\Menu;

use Illuminate\Foundation\Http\FormRequest;

class MenuItemRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id'          => ['nullable', 'exists:branches,id'],
            'menu_category_id'   => ['required', 'exists:menu_categories,id'],
            'sku'                => ['nullable', 'string', 'max:100'],
            'name'               => ['required', 'string', 'max:255'],
            'description'        => ['nullable', 'string', 'max:2000'],
            'image'              => ['nullable', 'image', 'mimes:jpeg,png,jpg,webp', 'max:2048'],
            'remove_image'       => ['nullable', 'boolean'],
            'price'              => ['required', 'numeric', 'min:0'],
            'cost_price'         => ['nullable', 'numeric', 'min:0'],
            'tax_rate_id'        => ['nullable', 'exists:tax_rates,id'],
            'is_veg'             => ['nullable', 'boolean'],
            'is_active'          => ['nullable', 'boolean'],
            'in_stock'           => ['nullable', 'boolean'],
            'preparation_counter_id' => ['nullable', 'exists:preparation_counters,id'],
            'prep_time_minutes'  => ['nullable', 'integer', 'min:0'],
            'variants'           => ['nullable', 'array'],
            'variants.*.name'    => ['required_with:variants', 'string', 'max:100'],
            'variants.*.price'   => ['required_with:variants', 'numeric', 'min:0'],
            'variants.*.cost_price' => ['nullable', 'numeric', 'min:0'],
            'modifier_group_ids' => ['nullable', 'array'],
            'modifier_group_ids.*' => ['exists:modifier_groups,id'],
        ];
    }

    public function messages(): array
    {
        return [
            'menu_category_id.required' => 'Category is required.',
            'menu_category_id.exists'   => 'Selected category does not exist.',
            'name.required'             => 'Menu item name is required.',
            'price.required'            => 'Price is required.',
            'price.numeric'             => 'Price must be a number.',
        ];
    }
}