<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CurrencyRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('currency')?->id;

        return [
            'code' => [
                'required',
                'string',
                'size:3',
                Rule::unique('currencies', 'code')->ignore($id),
            ],
            'name' => [
                'required',
                'string',
                'max:100',
            ],
            'symbol' => [
                'required',
                'string',
                'max:10',
            ],
            'exchange_rate' => [
                'required',
                'numeric',
                'min:0',
            ],
            'is_base' => [
                'nullable',
                'boolean',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'code.required' => 'Currency code is required.',
            'code.size' => 'Currency code must be exactly 3 characters (e.g., USD, NPR).',
            'code.unique' => 'This currency code already exists.',
            'name.required' => 'Currency name is required.',
            'symbol.required' => 'Currency symbol is required.',
            'exchange_rate.required' => 'Exchange rate is required.',
            'exchange_rate.numeric' => 'Exchange rate must be a number.',
            'exchange_rate.min' => 'Exchange rate cannot be negative.',
        ];
    }
}