<?php

namespace App\Http\Requests\Discount;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class DiscountRequest extends FormRequest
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
            'type' => [
                'required',
                Rule::in(['percent', 'fixed', 'bogo']),
            ],
            'value' => [
                'required',
                'numeric',
                'min:0',
            ],
            'applies_to' => [
                'nullable',
                Rule::in(['order', 'item', 'category']),
            ],
            'target_id' => [
                'nullable',
                'integer',
            ],
            'min_order_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'start_time' => [
                'nullable',
                'date_format:H:i:s',
            ],
            'end_time' => [
                'nullable',
                'date_format:H:i:s',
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
            'requires_approval' => [
                'nullable',
                'boolean',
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
            'branch_id.exists' => 'Selected branch does not exist.',
            'name.required' => 'Discount name is required.',
            'type.required' => 'Discount type is required.',
            'type.in' => 'Invalid discount type selected.',
            'value.required' => 'Discount value is required.',
            'value.numeric' => 'Discount value must be a number.',
            'value.min' => 'Discount value cannot be negative.',
            'applies_to.in' => 'Invalid applies to selected.',
            'min_order_amount.numeric' => 'Minimum order amount must be a number.',
            'min_order_amount.min' => 'Minimum order amount cannot be negative.',
            'start_time.date_format' => 'Start time must be in HH:MM:SS format.',
            'end_time.date_format' => 'End time must be in HH:MM:SS format.',
            'valid_to.after_or_equal' => 'Valid to must be after or equal to valid from.',
        ];
    }
}