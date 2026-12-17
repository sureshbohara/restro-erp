<?php

namespace App\Http\Requests\Notification;

use Illuminate\Foundation\Http\FormRequest;

class CampaignRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'channel' => ['required', 'in:sms,email,whatsapp'],
            'message' => ['required', 'string', 'max:5000'],
            'segment_id' => ['nullable', 'string'],
            'status' => ['sometimes', 'in:draft,scheduled,sent,cancelled'],
            'scheduled_at' => ['nullable', 'date', 'after:now'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Campaign name is required.',
            'channel.required' => 'Please select a channel.',
            'channel.in' => 'Invalid channel selected.',
            'message.required' => 'Campaign message is required.',
            'scheduled_at.after' => 'Scheduled time must be in the future.',
        ];
    }
}