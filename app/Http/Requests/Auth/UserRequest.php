<?php

namespace App\Http\Requests\Auth;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UserRequest extends FormRequest
{
  
    public function authorize(): bool
    {
        return true;
    }

   
    public function rules(): array
    {
        $userId = $this->route('user')?->id;
        $isUpdate = $this->isMethod('PUT') || $this->isMethod('PATCH');

        return [
            
            'name' => ['required', 'string', 'max:255'],
            'username' => [
                'required',
                'string',
                'max:100',
                'alpha_dash',
                Rule::unique('users', 'username')->ignore($userId),
            ],

      
            'email' => [
                'required',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($userId),
            ],


            'password' => $isUpdate
                ? ['nullable', 'string', 'min:8', 'confirmed']
                : ['required', 'string', 'min:8', 'confirmed'],

        
            'password_confirmation' => $isUpdate
                ? ['nullable', 'string']
                : ['required', 'string'],

        
            'roles' => [
                'required',
                'array',
                'min:1',
            ],
            'roles.*' => [
                'exists:roles,id',
            ],

            // Account status flags
            'is_active' => [
                'nullable',
                'boolean',
            ],
            'is_locked' => [
                'nullable',
                'boolean',
            ],
            'is_email_verified' => [
                'nullable',
                'boolean',
            ],
        ];
    }

 
    public function messages(): array
    {
        return [
            'username.required' => 'Username is required.',
            'username.unique' => 'This username is already taken.',
            'username.alpha_dash' => 'Username can only contain letters, numbers, dashes and underscores.',
            'username.max' => 'Username cannot exceed 100 characters.',

            'email.required' => 'Email address is required.',
            'email.email' => 'Please provide a valid email address.',
            'email.unique' => 'This email address is already registered.',
            'email.max' => 'Email cannot exceed 255 characters.',

            'password.required' => 'Password is required.',
            'password.min' => 'Password must be at least 8 characters.',
            'password.confirmed' => 'Password confirmation does not match.',

            'password_confirmation.required' => 'Please confirm the password.',

            'roles.required' => 'Please assign at least one role.',
            'roles.min' => 'Please assign at least one role.',
            'roles.array' => 'Roles must be an array.',
            'roles.*.exists' => 'One or more selected roles are invalid.',

            'is_active.boolean' => 'Active status must be true or false.',
            'is_locked.boolean' => 'Locked status must be true or false.',
            'is_email_verified.boolean' => 'Email verified status must be true or false.',
        ];
    }

  
    public function attributes(): array
    {
        return [
            'username' => 'username',
            'email' => 'email address',
            'password' => 'password',
            'password_confirmation' => 'password confirmation',
            'roles' => 'roles',
            'is_active' => 'active status',
            'is_locked' => 'locked status',
            'is_email_verified' => 'email verified status',
        ];
    }

   
    protected function prepareForValidation(): void
    {
   
        if ($this->has('is_active')) {
            $this->merge([
                'is_active' => filter_var($this->is_active, FILTER_VALIDATE_BOOLEAN),
            ]);
        }

        if ($this->has('is_locked')) {
            $this->merge([
                'is_locked' => filter_var($this->is_locked, FILTER_VALIDATE_BOOLEAN),
            ]);
        }

        if ($this->has('is_email_verified')) {
            $this->merge([
                'is_email_verified' => filter_var($this->is_email_verified, FILTER_VALIDATE_BOOLEAN),
            ]);
        }
    }
}