<?php

namespace App\Http\Requests\Discount;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CouponRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('coupon')?->id;

        return [
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('coupons', 'code')->ignore($id),
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'discount_id' => [
                'nullable',
                'exists:discounts,id',
            ],
            'type' => [
                'required',
                Rule::in(['percent', 'fixed']),
            ],
            'value' => [
                'required',
                'numeric',
                'min:0',
            ],
            'max_usage' => [
                'nullable',
                'integer',
                'min:1',
            ],
            'per_customer_limit' => [
                'nullable',
                'integer',
                'min:1',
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
        ];
    }

    public function messages(): array
    {
        return [
            'code.required' => 'Coupon code is required.',
            'code.unique' => 'This coupon code already exists.',
            'name.required' => 'Coupon name is required.',
            'discount_id.exists' => 'Selected discount does not exist.',
            'type.required' => 'Coupon type is required.',
            'type.in' => 'Invalid coupon type selected.',
            'value.required' => 'Coupon value is required.',
            'value.numeric' => 'Coupon value must be a number.',
            'value.min' => 'Coupon value cannot be negative.',
            'max_usage.min' => 'Maximum usage must be at least 1.',
            'per_customer_limit.min' => 'Per customer limit must be at least 1.',
            'valid_to.after_or_equal' => 'Valid to must be after or equal to valid from.',
        ];
    }
}