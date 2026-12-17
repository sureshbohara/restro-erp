import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Shield, Plus, Pencil, Trash2, Search, Key } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';

export default function RolesIndex({ roles = [] }) {
    const [search, setSearch] = useState('');

    const roleList = useMemo(() => {
        if (Array.isArray(roles)) return roles;
        return roles?.data ?? [];
    }, [roles]);

    const filteredRoles = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return roleList;
        return roleList.filter(role =>
            role.role_name?.toLowerCase().includes(term) ||
            role.role_code?.toLowerCase().includes(term)
        );
    }, [roleList, search]);

    const handleDelete = (role) => {
        if (role.is_system_role) {
            alert('System roles cannot be deleted.');
            return;
        }
        if (window.confirm(`Are you sure you want to delete "${role.role_name}"?`)) {
            router.delete(route('roles.destroy', role.id), { preserveScroll: true });
        }
    };

    const handleStatusToggle = (role) => {
        if (role.is_system_role) return;
        if (window.confirm(`Are you sure you want to ${role.is_active ? 'deactivate' : 'activate'} "${role.role_name}"?`)) {
            router.post(route('roles.status', role.id), { is_active: !role.is_active }, { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Roles & Permissions', href: route('roles.index') },
    ];

    return (
        <AppLayout>
            <Head title="Role Management" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Roles" breadcrumbItems={breadcrumbItems} />
                    <Link href={route('roles.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Create New Role
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by role name or code..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                        />
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[800px]">
                            <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                                <tr>
                                    <th className="table-th">Role Name</th>
                                    <th className="table-th">Role Code</th>
                                    <th className="table-th">Permissions</th>
                                    <th className="table-th">Status</th>
                                    <th className="table-th text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                                {filteredRoles.length > 0 ? (
                                    filteredRoles.map((role) => (
                                        <tr key={role.id} className="table-row-hover">
                                            <td className="table-td">
                                                <div className="flex items-center gap-2">
                                                    <Shield className="w-4 h-4 text-gray-400" />
                                                    <span className="font-medium text-gray-900 dark:text-white">{role.role_name}</span>
                                                    {role.is_system_role && (
                                                        <span className="px-2 py-0.5 text-[10px] font-semibold bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 rounded-full">
                                                            System
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="table-td font-mono">{role.role_code}</td>
                                            <td className="table-td">
                                                <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium rounded-md bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800">
                                                    <Key className="w-3 h-3 mr-1" />
                                                    {role.permissions?.length || 0} Permissions
                                                </span>
                                            </td>
                                            <td className="table-td">
                                                {!role.is_system_role && (
                                                    <button
                                                        onClick={() => handleStatusToggle(role)}
                                                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${role.is_active ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                                                    >
                                                        <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${role.is_active ? 'translate-x-6' : 'translate-x-1'}`} />
                                                    </button>
                                                )}
                                            </td>
                                            <td className="table-td text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {role.is_system_role ? (
                                                        <span className="p-1.5 text-gray-400 cursor-not-allowed" title="System roles cannot be modified">
                                                            <Shield className="w-4 h-4" />
                                                        </span>
                                                    ) : (
                                                        <>
                                                            <Link href={route('roles.edit', role.id)}>
                                                                <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                                    <Pencil className="w-3.5 h-3.5" />
                                                                </Button>
                                                            </Link>
                                                            <Button variant="outline" size="sm" className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => handleDelete(role)}>
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="5" className="px-4 py-8 text-center text-gray-500 dark:text-gray-400">
                                            No roles found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}