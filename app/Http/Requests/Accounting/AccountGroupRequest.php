<?php

namespace App\Http\Requests\Accounting;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class AccountGroupRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('account_group')?->id;

        return [
            'name' => [
                'required',
                'string',
                'max:255',
            ],
            'code' => [
                'required',
                'string',
                'max:50',
                Rule::unique('account_groups', 'code')->ignore($id),
            ],
            'type' => [
                'required',
                'string',
                'max:50',
            ],
            'parent_id' => [
                'nullable',
                'exists:account_groups,id',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Account group name is required.',
            'code.required' => 'Account group code is required.',
            'code.unique' => 'This account group code already exists.',
            'type.required' => 'Account group type is required.',
            'parent_id.exists' => 'Selected parent account group does not exist.',
        ];
    }
}