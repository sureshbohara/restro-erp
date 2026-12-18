<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;

class AccountGroupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return auth()->check();
    }

    public function rules(): array
    {
        $groupId = $this->route('account_group')?->id;

        return [
            'name' => 'required|string|max:255',
            'code' => [
                'required',
                'string',
                'max:50',
                'unique:account_groups,code,' . $groupId,
            ],
            'type' => 'required|in:asset,liability,equity,income,expense',
            'parent_id' => 'nullable|exists:account_groups,id',
            'is_active' => 'boolean',
        ];
    }
}