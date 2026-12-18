<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;

class BankAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        $bankAccountId = $this->route('bank_account')?->id;

        return [
            'account_id' => 'required|exists:accounts,id',
            'bank_name' => 'required|string|max:255',
            'account_number' => [
                'required',
                'string',
                'max:100',
                'unique:bank_accounts,account_number,' . $bankAccountId,
            ],
            'branch_name' => 'nullable|string|max:255',
            'account_holder_name' => 'required|string|max:255',
            'swift_code' => 'nullable|string|max:50',
            'is_active' => 'boolean',
        ];
    }
}