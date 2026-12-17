import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { DollarSign, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import CurrenciesTable from './CurrenciesTable';
import CurrencyFormModal from './CurrencyFormModal';

export default function CurrenciesIndex({ currencies = {} }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingCurrency, setEditingCurrency] = useState(null);

    const list = useMemo(() => currencies?.data ?? [], [currencies]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(c =>
            c.name?.toLowerCase().includes(term) ||
            c.code?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openCreate = () => { setEditingCurrency(null); setIsModalOpen(true); };
    const openEdit = (currency) => { setEditingCurrency(currency); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingCurrency(null); };

    const handleDelete = (currency) => {
        if (window.confirm(`Delete "${currency.name}"?`)) {
            router.delete(route('master.currencies.destroy', currency.id), { preserveScroll: true });
        }
    };

    const handleSetBase = (currency) => {
        if (window.confirm(`Set "${currency.name}" as base currency?`)) {
            router.post(route('master.currencies.base', currency.id), {}, { preserveScroll: true });
        }
    };

    return (
        <AppLayout>
            <Head title="Currencies" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Currencies" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Currencies', href: route('master.currencies.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Currency
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search by name or code..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="inputClass pl-10"
                        />
                    </div>
                </div>

                <CurrenciesTable
                    currencies={filtered}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onSetBase={handleSetBase}
                />

                <CurrencyFormModal
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    currency={editingCurrency}
                />
            </div>
        </AppLayout>
    );
}