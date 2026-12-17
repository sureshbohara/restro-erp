<?php

namespace App\Http\Requests\Menu;

use Illuminate\Foundation\Http\FormRequest;

class ModifierGroupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => [
                'required',
                'string',
                'max:100',
            ],
            'is_required' => [
                'nullable',
                'boolean',
            ],
            'min_selection' => [
                'nullable',
                'integer',
                'min:0',
            ],
            'max_selection' => [
                'nullable',
                'integer',
                'min:1',
            ],
            
            // Nested Modifiers Validation
            'modifiers' => [
                'nullable',
                'array',
            ],
            'modifiers.*.name' => [
                'required_with:modifiers',
                'string',
                'max:100',
            ],
            'modifiers.*.price' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'modifiers.*.is_active' => [
                'nullable',
                'boolean',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Modifier group name is required.',
            'modifiers.*.name.required_with' => 'Modifier name is required.',
            'modifiers.*.price.numeric' => 'Modifier price must be a number.',
        ];
    }
}