<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class LoyaltyPointRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        return [
            'customer_id' => ['required', 'exists:customers,id'],
            'order_id' => ['nullable', 'exists:orders,id'], 
            'type' => ['required', Rule::in(['earned', 'redeemed', 'expired', 'adjusted'])],
            'points' => ['required', 'integer', 'min:1'],
            'point_value' => ['nullable', 'numeric', 'min:0'],
            'expiry_date' => ['nullable', 'date', 'after:today'],
            'remarks' => ['nullable', 'string', 'max:1000'],
        ];
    }
}