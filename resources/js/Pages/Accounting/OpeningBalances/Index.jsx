import React, { useState, useMemo } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import { Search, Filter, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import OpeningBalancesTable from './OpeningBalancesTable'; 
import OpeningBalanceModal from './OpeningBalanceModal'; 

export default function OpeningBalancesIndex({ 
    balances = {}, 
    filters = {}, 
    branches = [], 
    customers = [], 
    suppliers = [], 
    accounts = [] 
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [branchFilter, setBranchFilter] = useState(filters.branch_id || '');
    const [partyTypeFilter, setPartyTypeFilter] = useState(filters.party_type || '');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const balanceList = useMemo(() => balances?.data ?? [], [balances]);

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        branch_id: branches[0]?.id || '',
        as_of_date: new Date().toISOString().split('T')[0],
        items: [
            { party_type: 'customer', party_id: '', account_id: '', amount: 0, type: 'receivable', remarks: '' }
        ]
    });

    const openModal = () => {
        clearErrors();
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        reset();
        setData('branch_id', branches[0]?.id || '');
        setData('as_of_date', new Date().toISOString().split('T')[0]);
        setData('items', [{ party_type: 'customer', party_id: '', account_id: '', amount: 0, type: 'receivable', remarks: '' }]);
    };

    const addRow = () => {
        setData('items', [
            ...data.items,
            { party_type: 'customer', party_id: '', account_id: '', amount: 0, type: 'receivable', remarks: '' }
        ]);
    };

    const removeRow = (index) => {
        if (data.items.length === 1) {
            alert('At least one row is required.');
            return;
        }
        const newItems = [...data.items];
        newItems.splice(index, 1);
        setData('items', newItems);
    };

    const updateRow = (index, field, value) => {
        const newItems = [...data.items];
        newItems[index][field] = value;

        if (field === 'party_type') {
            newItems[index].party_id = ''; 
            newItems[index].type = value === 'customer' ? 'receivable' : 'payable';
        }
        setData('items', newItems);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('accounting.opening-balances.store'), {
            preserveScroll: true,
            onSuccess: () => closeModal(),
        });
    };

    const handleDelete = (id) => {
        if (window.confirm('Are you sure you want to delete this opening balance?')) {
            router.delete(route('accounting.opening-balances.destroy', id), { preserveScroll: true });
        }
    };

    const applyFilters = () => {
        router.get(
            route('accounting.opening-balances.index'),
            { search: search.trim(), branch_id: branchFilter, party_type: partyTypeFilter },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setBranchFilter('');
        setPartyTypeFilter('');
        router.get(route('accounting.opening-balances.index'), {}, { preserveState: true, preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Opening Balances" />
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb
                        title="Accounting"
                        subTitle="Opening Balances"
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Opening Balances', href: route('accounting.opening-balances.index') },
                        ]}
                    />
                    <Button variant="primary" size="md" onClick={openModal}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Opening Balances
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative w-full md:w-1/3">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search remarks..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                className="inputClass pl-10 w-full"
                            />
                        </div>

                        <select value={branchFilter} onChange={(e) => setBranchFilter(e.target.value)} className="inputClass w-full md:w-1/4">
                            <option value="">All Branches</option>
                            {branches.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
                        </select>

                        <select value={partyTypeFilter} onChange={(e) => setPartyTypeFilter(e.target.value)} className="inputClass w-full md:w-1/4">
                            <option value="">All Parties</option>
                            <option value="customer">Customers</option>
                            <option value="supplier">Suppliers</option>
                        </select>

                        <div className="flex gap-2">
                            <Button variant="primary" size="md" onClick={applyFilters}>
                                <Filter className="w-4 h-4 mr-1.5" /> Filter
                            </Button>
                            {(search || branchFilter || partyTypeFilter) && (
                                <Button variant="secondary" size="md" onClick={clearFilters}>Clear</Button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="card overflow-hidden">
                    <OpeningBalancesTable 
                        balances={balanceList}
                        customers={customers}
                        suppliers={suppliers}
                        accounts={accounts}
                        onDelete={handleDelete}
                    />
                    <Pagination
                        links={balances.links}
                        from={balances.from}
                        to={balances.to}
                        total={balances.total}
                    />
                </div>

                <OpeningBalanceModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    branches={branches}
                    customers={customers}
                    suppliers={suppliers}
                    accounts={accounts}
                    data={data}
                    setData={setData}
                    errors={errors}
                    processing={processing}
                    addRow={addRow}
                    removeRow={removeRow}
                    updateRow={updateRow}
                    submit={submit}
                />
            </div>
        </AppLayout>
    );
}