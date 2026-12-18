<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;

class AccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        $accountId = $this->route('account')?->id;

        return [
            'account_group_id' => 'required|exists:account_groups,id',
            'name' => 'required|string|max:255',
            'code' => [
                'required',
                'string',
                'max:50',
                'unique:accounts,code,' . $accountId,
            ],
            'opening_balance' => 'nullable|numeric',
            'is_active' => 'boolean',
        ];
    }
}