<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('account')?->id;

        return [
            'account_group_id' => [
                'required',
                'exists:account_groups,id',
            ],
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('accounts', 'code')->ignore($id),
            ],
            'opening_balance' => [
                'nullable',
                'numeric',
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
            'account_group_id.required' => 'Account group is required.',
            'account_group_id.exists' => 'Selected account group does not exist.',
            'name.required' => 'Account name is required.',
            'code.required' => 'Account code is required.',
            'code.unique' => 'This account code already exists.',
            'opening_balance.numeric' => 'Opening balance must be a number.',
        ];
    }
}