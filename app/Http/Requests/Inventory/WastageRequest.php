<?php

namespace App\Http\Requests\Inventory;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class WastageRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'branch_id' => [
                'required',
                'exists:branches,id',
            ],
            'store_id' => [
                'required',
                'exists:stores,id',
            ],
            'item_id' => [
                'required',
                'exists:items,id',
            ],
            'quantity' => [
                'required',
                'numeric',
                'min:0.001',
            ],
            'type' => [
                'nullable',
                Rule::in(['wastage', 'damage', 'expired']),
            ],
            'reason' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'wastage_date' => [
                'required',
                'date',
                'before_or_equal:today',
            ],
        ];
    }
}