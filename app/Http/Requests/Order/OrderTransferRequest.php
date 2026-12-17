<?php

namespace App\Http\Requests\Order;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class OrderTransferRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'from_order_id' => [
                'required',
                'exists:orders,id',
            ],
            'to_order_id' => [
                'required',
                'exists:orders,id',
                'different:from_order_id',
            ],
            'type' => [
                'required',
                Rule::in(['transfer', 'split', 'merge']),
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:1000',
            ],
            'item_ids' => [
                'nullable',
                'array',
                'required_if:type,split',
            ],
            'item_ids.*' => [
                'exists:order_items,id',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'to_order_id.different' => 'Target order must be different from the current order.',
            'item_ids.required_if' => 'You must select at least one item to split.',
        ];
    }
}