<?php

namespace App\Http\Requests\Discount;

use Illuminate\Foundation\Http\FormRequest;

class CouponRedemptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'coupon_id' => [
                'required',
                'exists:coupons,id',
            ],
            'customer_id' => [
                'nullable',
                'exists:customers,id',
            ],
            'order_id' => [
                'required',
                'exists:orders,id',
            ],
            'discount_amount' => [
                'required',
                'numeric',
                'min:0',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'coupon_id.required' => 'Coupon is required.',
            'coupon_id.exists' => 'Selected coupon does not exist.',
            'customer_id.exists' => 'Selected customer does not exist.',
            'order_id.required' => 'Order is required.',
            'order_id.exists' => 'Selected order does not exist.',
            'discount_amount.required' => 'Discount amount is required.',
            'discount_amount.numeric' => 'Discount amount must be a number.',
            'discount_amount.min' => 'Discount amount cannot be negative.',
        ];
    }
}