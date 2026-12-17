<?php

namespace App\Services\CRM;

use App\Models\CRM\CustomerFeedback;
use App\Services\BaseService;
use Illuminate\Pagination\LengthAwarePaginator;

class CustomerFeedbackService extends BaseService
{
    protected array $filterable = ['status', 'type', 'branch_id'];
    protected string $defaultSort = 'created_at';
    protected string $defaultDirection = 'desc';

    protected function model(): string 
    { 
        return CustomerFeedback::class; 
    }

    public function getAll(array $filters = [], int $perPage = 20): LengthAwarePaginator
    {
        $query = $this->query()->with(['customer', 'branch']);

        if (!empty($filters['status'])) {
            $query->where('status', $filters['status']);
        }
        if (!empty($filters['type'])) {
            $query->where('type', $filters['type']);
        }
        if (!empty($filters['search'])) {
            $query->where(function($q) use ($filters) {
                $q->where('comments', 'like', '%' . $filters['search'] . '%')
                  ->orWhereHas('customer', function($cq) use ($filters) {
                      $cq->where('name', 'like', '%' . $filters['search'] . '%');
                  });
            });
        }

        return $query->orderBy($this->defaultSort, $this->defaultDirection)->paginate($perPage)->withQueryString();
    }

  
    public function create(array $data): CustomerFeedback
    {
        return CustomerFeedback::create($data);
    }

    public function resolveFeedback(CustomerFeedback $feedback, string $response = null): CustomerFeedback
    {
        $feedback->update([
            'status' => 'resolved',
            'comments' => $feedback->comments . ($response ? "\n\n[Admin Response]: " . $response : ''),
        ]);

        return $feedback->fresh(['customer', 'branch']);
    }
}