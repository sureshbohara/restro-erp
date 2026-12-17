import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Percent, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import TaxRatesTable from './TaxRatesTable';
import TaxRateFormModal from './TaxRateFormModal';

export default function TaxRatesIndex({ taxRates = {}, types = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTaxRate, setEditingTaxRate] = useState(null);

    const list = useMemo(() => taxRates?.data ?? [], [taxRates]);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(t =>
            t.name?.toLowerCase().includes(term) ||
            t.type?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openCreate = () => { setEditingTaxRate(null); setIsModalOpen(true); };
    const openEdit = (taxRate) => { setEditingTaxRate(taxRate); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingTaxRate(null); };

    const handleDelete = (taxRate) => {
        if (window.confirm(`Delete "${taxRate.name}"?`)) {
            router.delete(route('master.tax-rates.destroy', taxRate.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.tax-rates.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Tax Rates" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Tax Rates" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Tax Rates', href: route('master.tax-rates.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Tax Rate
                    </Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or type..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <TaxRatesTable taxRates={filtered} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />

                <TaxRateFormModal isOpen={isModalOpen} onClose={closeModal} taxRate={editingTaxRate} types={types} />
            </div>
        </AppLayout>
    );
}