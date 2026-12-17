<?php

namespace App\Http\Requests\Recipe;

use Illuminate\Foundation\Http\FormRequest;

class RecipeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'menu_item_id' => [
                'required',
                'exists:menu_items,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'instructions' => [
                'nullable',
                'string',
                'max:5000',
            ],
            'yield_quantity' => [
                'nullable',
                'numeric',
                'min:0.001',
            ],
            'yield_unit_id' => [
                'nullable',
                'exists:units,id',
            ],
            'is_active' => [
                'nullable',
                'boolean',
            ],
            'ingredients' => [
                'required',
                'array',
                'min:1',
            ],
            'ingredients.*.item_id' => [
                'required',
                'exists:items,id',
            ],
            'ingredients.*.quantity' => [
                'required',
                'numeric',
                'min:0.001',
            ],
            'ingredients.*.unit_id' => [
                'nullable',
                'exists:units,id',
            ],
            'ingredients.*.unit_cost' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'ingredients.*.wastage_percent' => [
                'nullable',
                'numeric',
                'min:0',
                'max:100',
            ],
            'ingredients.*.notes' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'menu_item_id.required' => 'Menu item is required.',
            'menu_item_id.exists'   => 'Selected menu item does not exist.',
            'name.required'         => 'Recipe name is required.',
            'name.max'              => 'Recipe name cannot exceed 255 characters.',
            'instructions.max'      => 'Instructions cannot exceed 5000 characters.',
            'yield_quantity.numeric' => 'Yield quantity must be a number.',
            'yield_quantity.min'    => 'Yield quantity must be at least 0.001.',
            'yield_unit_id.exists'  => 'Selected unit does not exist.',
            'ingredients.required'  => 'At least one ingredient is required.',
            'ingredients.array'     => 'Ingredients must be an array.',
            'ingredients.min'       => 'At least one ingredient is required.',
            'ingredients.*.item_id.required' => 'Item is required for each ingredient.',
            'ingredients.*.item_id.exists'   => 'Selected item does not exist.',
            'ingredients.*.quantity.required' => 'Quantity is required for each ingredient.',
            'ingredients.*.quantity.numeric'  => 'Quantity must be a number.',
            'ingredients.*.quantity.min'      => 'Quantity must be at least 0.001.',
            'ingredients.*.unit_id.exists'    => 'Selected unit does not exist.',
            'ingredients.*.unit_cost.numeric' => 'Unit cost must be a number.',
            'ingredients.*.unit_cost.min'     => 'Unit cost cannot be negative.',
            'ingredients.*.wastage_percent.max' => 'Wastage percent cannot exceed 100%.',
            'ingredients.*.notes.max'           => 'Notes cannot exceed 1000 characters.',
        ];
    }
}