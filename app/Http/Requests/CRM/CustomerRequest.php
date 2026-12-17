<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CustomerRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('customer')?->id;

        return [
            'code' => ['nullable', 'string', 'max:50', Rule::unique('customers', 'code')->ignore($id)],
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:30', Rule::unique('customers', 'phone')->ignore($id)],
            'email' => ['nullable', 'email', 'max:255'],
            'dob' => ['nullable', 'date', 'before:today'],
            'anniversary' => ['nullable', 'date'],
            'address' => ['nullable', 'string', 'max:1000'],
            'notes' => ['nullable', 'string', 'max:1000'],
            'gender' => ['nullable', Rule::in(['male', 'female', 'other'])],
            'membership_tier_id' => ['nullable', 'exists:membership_tiers,id'],
            'loyalty_points' => ['nullable', 'integer', 'min:0'],
            'wallet_balance' => ['nullable', 'numeric', 'min:0'],
            'total_spent' => ['nullable', 'numeric', 'min:0'],
            'total_orders' => ['nullable', 'integer', 'min:0'],
            'segment' => ['nullable', 'string', 'max:50'],
            'preferences' => ['nullable', 'string', 'max:2000'],
            'is_active' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'code.unique' => 'This customer code already exists.',
            'name.required' => 'Customer name is required.',
            'phone.required' => 'Phone number is required.',
            'phone.unique' => 'This phone number is already registered.',
            'dob.before' => 'Date of birth must be before today.',
            'gender.in' => 'Invalid gender selected.',
            'loyalty_points.min' => 'Loyalty points cannot be negative.',
            'wallet_balance.min' => 'Wallet balance cannot be negative.',
        ];
    }
}