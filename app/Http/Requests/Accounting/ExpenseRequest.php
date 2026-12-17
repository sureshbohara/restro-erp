<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class ExpenseRequest extends FormRequest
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
            'expense_category_id' => [
                'required',
                'exists:expense_categories,id',
            ],
            'account_id' => [
                'nullable',
                'exists:accounts,id',
            ],
            'expense_no' => [
                'required',
                'string',
                'max:100',
                'unique:expenses,expense_no',
            ],
            'expense_date' => [
                'required',
                'date',
            ],
            'amount' => [
                'required',
                'numeric',
                'min:0.01',
            ],
            'payment_method_id' => [
                'nullable',
                'exists:payment_methods,id',
            ],
            'description' => [
                'nullable',
                'string',
                'max:2000',
            ],
            'status' => [
                'nullable',
                Rule::in(['pending', 'approved', 'paid']),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'branch_id.required' => 'Branch is required.',
            'branch_id.exists' => 'Selected branch does not exist.',
            'expense_category_id.required' => 'Expense category is required.',
            'expense_category_id.exists' => 'Selected expense category does not exist.',
            'account_id.exists' => 'Selected account does not exist.',
            'expense_no.required' => 'Expense number is required.',
            'expense_no.unique' => 'This expense number already exists.',
            'expense_date.required' => 'Expense date is required.',
            'amount.required' => 'Amount is required.',
            'amount.numeric' => 'Amount must be a number.',
            'amount.min' => 'Amount must be at least 0.01.',
            'payment_method_id.exists' => 'Selected payment method does not exist.',
            'status.in' => 'Invalid expense status selected.',
        ];
    }
}