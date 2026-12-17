<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class RoleRequest extends FormRequest
{
    public function authorize(): bool { return true; }

    public function rules(): array
    {
        $id = $this->route('role')?->id;

        return [
            'role_name' => 'required|string|max:255',
            'role_code' => [
                'required', 'string', 'max:100', 'alpha_dash',
                Rule::unique('roles', 'role_code')->ignore($id),
            ],
            'description' => 'nullable|string',
            'is_system_role' => 'boolean',
            'is_active' => 'boolean',
            'permissions' => 'nullable|array',
            'permissions.*' => 'exists:permissions,id',
        ];
    }

    public function messages(): array
    {
        return [
            'role_name.required' => 'Role name is required.',
            'role_code.required' => 'Role code is required.',
            'role_code.unique' => 'This role code is already taken.',
            'role_code.alpha_dash' => 'Role code can only contain letters, numbers, dashes and underscores.',
            'permissions.*.exists' => 'One or more selected permissions are invalid.',
        ];
    }
}