<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('store')?->id;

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
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('stores', 'code')->ignore($id),
            ],
            'type' => [
                'nullable',
                Rule::in(['main', 'kitchen', 'bar', 'central']),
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
            'name.required' => 'Store name is required.',
            'code.required' => 'Store code is required.',
            'code.unique' => 'This store code already exists.',
            'type.in' => 'Invalid store type selected.',
        ];
    }
}