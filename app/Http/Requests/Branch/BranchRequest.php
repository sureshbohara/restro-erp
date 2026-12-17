<?php

namespace App\Http\Requests\Branch;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class BranchRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        $id = $this->route('branch')?->id;

        return [
            'name' => ['required', 'string', 'max:255'],
            'code' => ['required', 'string', 'max:50', Rule::unique('branches', 'code')->ignore($id)],
            'type' => ['nullable', Rule::in(['branch', 'franchise', 'outlet'])],
            'parent_id' => ['nullable', 'exists:branches,id'],
            'phone' => ['nullable', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:255'],
            'address' => ['nullable', 'string', 'max:1000'],
            'location_id' => ['nullable', 'exists:locations,id'],
            'pan_vat_no' => ['nullable', 'string', 'max:50'],
            'service_charge_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'vat_percent' => ['nullable', 'numeric', 'min:0', 'max:100'],
            'status' => ['nullable', Rule::in(['active', 'inactive'])],
            'receipt_footer' => ['nullable', 'string', 'max:1000'],
            'printer_ip' => ['nullable', 'string', 'max:50'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Branch name is required.',
            'code.required' => 'Branch code is required.',
            'code.unique' => 'This branch code already exists.',
            'type.in' => 'Invalid branch type selected.',
            'parent_id.exists' => 'Selected parent branch does not exist.',
            'email.email' => 'Please provide a valid email address.',
            'location_id.exists' => 'Selected location does not exist.',
            'service_charge_percent.numeric' => 'Service charge must be a number.',
            'service_charge_percent.max' => 'Service charge cannot exceed 100%.',
            'vat_percent.numeric' => 'VAT must be a number.',
            'vat_percent.max' => 'VAT cannot exceed 100%.',
            'status.in' => 'Invalid status selected.',
        ];
    }
}