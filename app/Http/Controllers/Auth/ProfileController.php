<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\UpdateProfileRequest;
use App\Http\Requests\Auth\UpdatePasswordRequest;
use App\Services\Auth\ProfileService;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class ProfileController extends Controller
{
    public function __construct(protected ProfileService $profileService) {}

   
    public function editProfile(){
        return Inertia::render('Profile/ProfileUpdate', [
            'user' => $this->profileService->getProfileData(),
        ]);
    }

  
    public function updateProfile(UpdateProfileRequest $request){
        $user = Auth::user();
        $data = $request->validated();
        $this->profileService->updateProfile($user,$data,$request->file('image'));
        return back()->with('success', 'Profile successfully updated!');
    }


    public function showChangePassword(){
        return Inertia::render('Profile/ChangePassword');
    }


    public function changePassword(UpdatePasswordRequest $request){
        $this->profileService->changePassword(
            Auth::user(),
            $request->validated('password')
        );
        return back()->with('success','Password changed successfully.');
    }
}