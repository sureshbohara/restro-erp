<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class TaxRateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('tax_rate')?->id;

        return [
            'name' => [
                'required',
                'string',
                'max:100',
                Rule::unique('tax_rates', 'name')->ignore($id),
            ],
            'rate' => [
                'required',
                'numeric',
                'min:0',
                'max:100',
            ],
            'type' => [
                'required',
                Rule::in(['vat', 'service_charge', 'other']),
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
            'name.required' => 'Tax rate name is required.',
            'name.unique' => 'This tax rate name already exists.',
            'rate.required' => 'Rate percentage is required.',
            'rate.numeric' => 'Rate must be a number.',
            'rate.min' => 'Rate cannot be negative.',
            'rate.max' => 'Rate cannot exceed 100%.',
            'type.required' => 'Tax type is required.',
            'type.in' => 'Invalid tax type selected.',
        ];
    }
}