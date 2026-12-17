<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RoleRequest;
use App\Models\Auth\Role;
use App\Services\Auth\RoleService;
use App\Services\Auth\PermissionService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class RoleController extends Controller
{
    public function __construct(protected RoleService $roleService,protected PermissionService $permissionService){}

    public function index(){
        return Inertia::render('System/Roles/Index', [
            'roles' => $this->roleService->getAll(request()->all()),
        ]);
    }

    public function create(){
        return Inertia::render('System/Roles/Form', [
            'role' => null,
            'groupedPermissions' => $this->permissionService->getAllGrouped(),
        ]);
    }

    public function store(RoleRequest $request){
        $this->roleService->create($request->validated());
        return redirect()->route('roles.index')->with('success', 'Role created successfully.');
    }

    public function edit(Role $role){
        if ($role->is_system_role) {
            return redirect()->route('roles.index')->with('error', 'System roles cannot be modified.');
        }

        return Inertia::render('System/Roles/Form', [
            'role' => $role->load('permissions:id,permission_name,permission_code'),
            'groupedPermissions' => $this->permissionService->getAllGrouped(),
        ]);
    }

    public function update(RoleRequest $request, Role $role){
        if ($role->is_system_role) {
            return back()->with('error', 'System roles cannot be modified.');
        }

        $this->roleService->update($role, $request->validated());
        return redirect()->route('roles.index')->with('success', 'Role updated successfully.');
    }

    public function destroy(Role $role){
        if ($role->is_system_role) {
            return back()->with('error', 'System roles cannot be deleted.');
        }

        $this->roleService->delete($role);
        return redirect()->route('roles.index')->with('success', 'Role deleted successfully.');
    }

    public function updateStatus(Request $request, Role $role){
        if ($role->is_system_role) {
            return back()->with('error', 'System roles cannot be deactivated.');
        }

        $request->validate(['is_active' => 'required|boolean']);
        $this->roleService->update($role, ['is_active' => $request->boolean('is_active')]);
        
        return back()->with('success', 'Role status updated successfully.');
    }
}