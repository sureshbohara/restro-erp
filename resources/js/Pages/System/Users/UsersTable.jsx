import React from 'react';
import { Link } from '@inertiajs/react';
import { Mail, Pencil, Trash2, User as UserIcon } from 'lucide-react';
import Button from '@/Components/Shared/Button';

export default function UsersTable({ users = [], onStatusChange, onDelete }) {
    return (
        <div className="card overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full min-w-[900px]">
                    <thead className="bg-primary-50 dark:bg-primary-900/20 border-b border-gray-200 dark:border-slate-700">
                        <tr>
                            <th className="table-th">User</th>
                            <th className="table-th">Username</th>
                            <th className="table-th">Roles</th>
                            <th className="table-th">Last Login</th>
                            <th className="table-th">Status</th>
                            <th className="table-th text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-slate-700">
                        {users.length > 0 ? (
                            users.map((user) => (
                                <tr key={user.id} className="table-row-hover">
                                    <td className="table-td">
                                        <div className="flex items-center gap-3">
                                            <div className="w-9 h-9 rounded-full bg-primary-100 dark:bg-primary-900/30 flex items-center justify-center text-primary-700 dark:text-primary-400 font-semibold text-sm">
                                                {user.username?.charAt(0).toUpperCase() || 'U'}
                                            </div>
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-white text-sm">{user.name}</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                    <Mail className="w-3 h-3" /> {user.email}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="table-td font-mono">{user.username || '—'}</td>
                                    <td className="table-td">
                                        <div className="flex flex-wrap gap-1">
                                            {user.roles?.length ? (
                                                user.roles.map((role) => (
                                                    <span key={role.id} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300">
                                                        {role.role_code}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-xs text-gray-400">No role</span>
                                            )}
                                        </div>
                                    </td>
                                    <td className="table-td text-xs text-gray-500 dark:text-gray-400">
                                        {user.last_login_at ? new Date(user.last_login_at).toLocaleDateString() : 'Never'}
                                    </td>
                                    <td className="table-td">
                                        <button
                                            type="button"
                                            onClick={() => onStatusChange(user.id, user.is_active)}
                                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800 ${
                                                user.is_active ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
                                            }`}
                                        >
                                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
                                                user.is_active ? 'translate-x-6' : 'translate-x-1'
                                            }`} />
                                        </button>
                                    </td>
                                    <td className="table-td text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link href={route('users.edit', user.id)}>
                                                <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 dark:border-blue-800 hover:bg-blue-50 dark:hover:bg-blue-900/20">
                                                    <Pencil className="w-3.5 h-3.5" />
                                                </Button>
                                            </Link>
                                            <Button variant="outline" size="sm" className="text-red-600 border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20" onClick={() => onDelete(user.id, user.username)}>
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="6" className="px-4 py-12 text-center text-gray-500 dark:text-gray-400">
                                    <UserIcon className="w-12 h-12 mx-auto mb-2 opacity-20" />
                                    <p className="text-sm font-medium">No users found</p>
                                    <p className="text-xs mt-1">Try adjusting your search or add a new user.</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}