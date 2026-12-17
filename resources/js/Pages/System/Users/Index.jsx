import React, { useState, useMemo } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Plus, Search } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import UsersTable from './UsersTable';

export default function UsersIndex({ users = [] }) {
    const [search, setSearch] = useState('');

    const userList = useMemo(() => {
        if (Array.isArray(users)) return users;
        return users?.data ?? [];
    }, [users]);

    const filteredUsers = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return userList;
        return userList.filter(user =>
            user.username?.toLowerCase().includes(term) ||
            user.email?.toLowerCase().includes(term) ||
            user.roles?.some(r => r.role_code?.toLowerCase().includes(term))
        );
    }, [userList, search]);

    const handleStatusChange = (id, currentStatus) => {
        router.post(route('users.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    const handleDelete = (id, name) => {
        if (window.confirm(`Are you sure you want to delete user "${name}"?\n\nThis action cannot be undone.`)) {
            router.delete(route('users.destroy', id), { preserveScroll: true });
        }
    };

    const breadcrumbItems = [
        { label: 'System', href: route('dashboard.index') },
        { label: 'Users', href: route('users.index') },
    ];

    return (
        <AppLayout>
            <Head title="User Management" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="System" subTitle="Users List" breadcrumbItems={breadcrumbItems} />
                    <Link href={route('users.create')}>
                        <Button variant="primary" size="md">
                            <Plus className="w-4 h-4 mr-1.5" /> Add New User
                        </Button>
                    </Link>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by username, email or role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 focus:ring-2 focus:ring-primary-500 text-gray-900 dark:text-white"
                        />
                    </div>
                </div>

                <UsersTable
                    users={filteredUsers}
                    onStatusChange={handleStatusChange}
                    onDelete={handleDelete}
                />
            </div>
        </AppLayout>
    );
}