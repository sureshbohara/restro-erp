<?php

namespace App\Http\Requests\Billing;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class InvoiceRequest extends FormRequest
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
            'order_id' => [
                'nullable',
                'exists:orders,id',
            ],
            'customer_id' => [
                'nullable',
                'exists:customers,id',
            ],
            'invoice_no' => [
                'required',
                'string',
                'max:100',
                'unique:invoices,invoice_no',
            ],
            'invoice_date' => [
                'required',
                'date',
            ],
            'sub_total' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'discount_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'service_charge' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'vat_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'round_off' => [
                'nullable',
                'numeric',
            ],
            'total_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'paid_amount' => [
                'nullable',
                'numeric',
                'min:0',
            ],
            'balance' => [
                'nullable',
                'numeric',
            ],
            'status' => [
                'nullable',
                Rule::in(['draft', 'issued', 'partially_paid', 'paid', 'refunded', 'cancelled']),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.required' => 'Branch is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'order_id.exists' => 'Selected order does not exist.',
            'customer_id.exists' => 'Selected customer does not exist.',
            'invoice_no.required' => 'Invoice number is required.',
            'invoice_no.unique' => 'This invoice number already exists.',
            'invoice_date.required' => 'Invoice date is required.',
            'sub_total.numeric' => 'Sub total must be a number.',
            'sub_total.min' => 'Sub total cannot be negative.',
            'status.in' => 'Invalid invoice status selected.',
        ];
    }
}