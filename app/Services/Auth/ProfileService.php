<?php

namespace App\Services\Auth;

use App\Models\Auth\User;
use App\Models\Staff\Staff;
use App\Models\Branch\Branch;
use App\Services\BaseService;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Http\UploadedFile;

class ProfileService extends BaseService
{
    protected array $relations = ['staff'];

    protected function model(): string
    {
        return User::class;
    }

    public function getProfileData(): array
    {
        $user = Auth::user()->load('staff');
        $profileData = $user->toArray();
        
        if ($user->staff) {
            $nameParts = explode(' ', $user->staff->name, 2);
            $profileData['first_name'] = $nameParts[0] ?? '';
            $profileData['last_name'] = $nameParts[1] ?? '';
            $profileData['phone'] = $user->staff->phone;
            $profileData['gender'] = $user->staff->gender ?? null;
            $profileData['date_of_birth'] = $user->staff->joining_date;
            $profileData['address'] = $user->staff->address;
            
            $profileData['image'] = $user->staff->image 
                ? Storage::url($user->staff->image)
                : null;
        } else {
            $profileData = array_merge($profileData, [
                'first_name'    => '',
                'last_name'     => '',
                'phone'         => null,
                'gender'        => null,
                'date_of_birth' => null,
                'address'       => null,
                'image'         => null,
            ]);
        }

        return $profileData;
    }

    public function updateProfile(User $user, array $data, ?UploadedFile $image = null): void
    {
        DB::transaction(function () use ($user, $data, $image) {
            $user->update([
                'username' => $data['username'],
                'email'    => $data['email'],
            ]);

            $fullName = trim(($data['first_name'] ?? '') . ' ' . ($data['last_name'] ?? ''));
            
            $staffData = [
                'name'    => $fullName ?: $user->name,
                'email'   => $data['email'],
                'phone'   => $data['phone'] ?? null,
                'address' => $data['address'] ?? null,
            ];

            if (isset($data['gender'])) {
                $staffData['gender'] = $data['gender'];
            }

            if ($image) {
                $staffData['image'] = $image->store('avatars', 'public');
            }

            if (!empty($data['remove_image'])) {
                $staffData['image'] = null;
            }

            if ($user->staff) {
                $oldImage = $user->staff->image;
                $user->staff->update($staffData);
                

                if ($image && $oldImage && Storage::disk('public')->exists($oldImage)) {
                    Storage::disk('public')->delete($oldImage);
                }
                

                if (!empty($data['remove_image']) && $oldImage && Storage::disk('public')->exists($oldImage)) {
                    Storage::disk('public')->delete($oldImage);
                }
            } else {
                $headOffice = Branch::first();

                $newStaff = Staff::create([
                    'branch_id'     => $headOffice?->id,
                    'employee_code' => 'EMP-' . strtoupper(Str::random(6)),
                    'name'          => $staffData['name'],
                    'email'         => $staffData['email'],
                    'phone'         => $staffData['phone'],
                    'address'       => $staffData['address'],
                    'gender'        => $staffData['gender'] ?? null,
                    'designation'   => 'staff',
                    'joining_date'  => now()->toDateString(),
                    'status'        => 'active',
                    'image'         => $staffData['image'] ?? null,
                ]);
                
                $user->update([
                    'staff_id' => $newStaff->id,
                ]);
            }
            
            $user->unsetRelation('staff');
        });
    }
 
    public function changePassword(User $user, string $newPassword): void
    {
        $updateData = [
            'password' => Hash::make($newPassword),
        ];

        if (array_key_exists('password_changed_at', $user->getAttributes())) {
            $updateData['password_changed_at'] = now();
        }

        $user->update($updateData);
    }
}