<?php

namespace App\Http\Requests\Master;

use Illuminate\Foundation\Http\FormRequest;

class SettingUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'settings' => 'required|json',
            'logo'     => 'nullable|image|mimes:png,jpg,jpeg,svg,webp|max:2048',
            'favicon'  => 'nullable|image|mimes:png,jpg,ico,webp|max:1024',
        ];
    }

    public function messages(): array
    {
        return [
            'settings.required' => 'Settings data is required.',
            'settings.json'     => 'Settings must be valid JSON.',
            'logo.image'        => 'Logo must be an image file.',
            'logo.max'          => 'Logo size must not exceed 2MB.',
            'favicon.image'     => 'Favicon must be an image file.',
            'favicon.max'       => 'Favicon size must not exceed 1MB.',
        ];
    }
}