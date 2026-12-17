<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\UserRequest;
use App\Models\Auth\User;
use App\Services\Auth\UserService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class UserController extends Controller
{
    public function __construct(protected UserService $service) {}

    public function index(){
        return Inertia::render('System/Users/Index', [
            'users' => $this->service->getAll(request()->all()),
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function create(){
        return Inertia::render('System/Users/Form', [
            'user' => null,
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function store(UserRequest $request){
        $this->service->create($request->validated());
        return redirect()->route('users.index')->with('success', 'User created successfully.');
    }

    public function edit(User $user){
        return Inertia::render('System/Users/Form', [
            'user' => $user->load('roles'),
            'dropdownData' => $this->service->getDropdownData(),
        ]);
    }

    public function update(UserRequest $request, User $user){
        $this->service->update($user, $request->validated());
        return redirect()->route('users.index')->with('success', 'User updated successfully.');
    }

    public function destroy(User $user){
        $this->service->delete($user);
        return redirect()->route('users.index')->with('success', 'User deleted successfully.');
    }

    public function updateStatus(Request $request, User $user){
        $request->validate(['is_active' => 'required|boolean']);
        $this->service->update($user, ['is_active' => $request->boolean('is_active')]);
        return back()->with('success', 'User status updated successfully.');
    }
}