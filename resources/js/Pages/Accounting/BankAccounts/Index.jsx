import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Plus } from 'lucide-react';

import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';

import BankAccountsTable from './BankAccountsTable';
import BankAccountModal from './BankAccountModal';

export default function BankAccountsIndex({
    bankAccounts = {},
    filters = {},
    accounts = [],
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBankAccount, setEditingBankAccount] = useState(null);


    const bankAccountList = useMemo(
        () => bankAccounts?.data ?? [],
        [bankAccounts]
    );


    const openCreate = () => {
        setEditingBankAccount(null);
        setIsModalOpen(true);
    };

   
    const openEdit = (bankAccount) => {
        setEditingBankAccount(bankAccount);
        setIsModalOpen(true);
    };


    const closeModal = () => {
        setIsModalOpen(false);
        setEditingBankAccount(null);
    };


    const handleDelete = (id) => {
        if (window.confirm('Delete this bank account?')) {
            router.delete(
                route('accounting.bank-accounts.destroy', id),
                {
                    preserveScroll: true,
                }
            );
        }
    };

    
    const handleStatus = (id, currentStatus) => {
        router.post(
            route('accounting.bank-accounts.status', id),
            {
                is_active: !currentStatus,
            },
            {
                preserveScroll: true,
            }
        );
    };


    const applyFilters = () => {
        router.get(
            route('accounting.bank-accounts.index'),
            {
                search: search.trim(),
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <AppLayout>
            <Head title="Bank Accounts" />

            <div className="space-y-4">

      
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">

                    <Breadcrumb
                        title="Accounting"
                        subTitle="Bank Accounts"
                        breadcrumbItems={[
                            {
                                label: 'Dashboard',
                                href: route('dashboard.index'),
                            },
                            {
                                label: 'Bank Accounts',
                                href: route('accounting.bank-accounts.index'),
                            },
                        ]}
                    />

                    <Button
                        variant="primary"
                        size="md"
                        onClick={openCreate}
                    >
                        <Plus className="w-4 h-4 mr-1.5" />
                        Add Bank Account
                    </Button>

                </div>

    
                <div className="card p-4">

                    <div className="relative w-full">

                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />

                        <input
                            type="text"
                            placeholder="Search bank accounts..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            onKeyDown={(e) =>
                                e.key === 'Enter' && applyFilters()
                            }
                            className="inputClass pl-10 w-full"
                        />

                    </div>

                </div>

                
                <div className="card overflow-hidden">

                    <BankAccountsTable
                        bankAccounts={bankAccountList}
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onStatus={handleStatus}
                    />

            
                    <Pagination
                        links={bankAccounts.links}
                        from={bankAccounts.from}
                        to={bankAccounts.to}
                        total={bankAccounts.total}
                    />

                </div>

         
                <BankAccountModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    bankAccount={editingBankAccount}
                    accounts={accounts}
                />

            </div>
        </AppLayout>
    );
}
