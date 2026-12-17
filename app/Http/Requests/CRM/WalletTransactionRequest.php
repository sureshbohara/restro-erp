<?php

namespace App\Http\Requests\CRM;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;
use App\Models\CRM\Customer;

class WalletTransactionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'customer_id' => [
                'required',
                'exists:customers,id',
            ],
            'type' => [
                'required',
                Rule::in(['credit', 'debit']),
            ],
            'amount' => [
                'required',
                'numeric',
                'min:0.01',
                function ($attribute, $value, $fail) {
                    if ($this->type === 'debit') {
                        $customer = Customer::find($this->customer_id);
                        if ($customer && $customer->wallet_balance < $value) {
                            $fail('Insufficient wallet balance. Current balance is Rs. ' . number_format($customer->wallet_balance, 2));
                        }
                    }
                },
            ],
            'reference_type' => [
                'nullable',
                'string',
                'max:100',
            ],
            'reference_id' => [
                'nullable',
                'integer',
            ],
            'remarks' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'customer_id.required' => 'Customer is required.',
            'customer_id.exists' => 'Selected customer does not exist.',
            'type.required' => 'Transaction type is required.',
            'type.in' => 'Invalid transaction type selected.',
            'amount.required' => 'Amount is required.',
            'amount.min' => 'Amount must be at least 0.01.',
        ];
    }
}