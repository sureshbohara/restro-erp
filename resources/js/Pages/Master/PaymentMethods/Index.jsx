import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { CreditCard, Search, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import PaymentMethodsTable from './PaymentMethodsTable';
import PaymentMethodFormModal from './PaymentMethodFormModal';

export default function PaymentMethodsIndex({ paymentMethods = {} }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingMethod, setEditingMethod] = useState(null);

    const list = useMemo(() => paymentMethods?.data ?? [], [paymentMethods]);
    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(m => m.name?.toLowerCase().includes(term) || m.code?.toLowerCase().includes(term));
    }, [list, search]);

    const openCreate = () => { setEditingMethod(null); setIsModalOpen(true); };
    const openEdit = (method) => { setEditingMethod(method); setIsModalOpen(true); };
    const closeModal = () => { setIsModalOpen(false); setEditingMethod(null); };

    const handleDelete = (method) => {
        if (window.confirm(`Delete "${method.name}"?`)) router.delete(route('master.payment-methods.destroy', method.id), { preserveScroll: true });
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('master.payment-methods.status', id), { is_active: !currentStatus }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Payment Methods" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb title="Master Data" subTitle="Payment Methods" breadcrumbItems={[
                        { label: 'Dashboard', href: route('dashboard.index') },
                        { label: 'Payment Methods', href: route('master.payment-methods.index') },
                    ]} />
                    <Button variant="primary" size="md" onClick={openCreate}><Plus className="w-4 h-4 mr-1.5" /> Add Payment Method</Button>
                </div>

                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input type="text" placeholder="Search by name or code..." value={search} onChange={(e) => setSearch(e.target.value)} className="inputClass pl-10" />
                    </div>
                </div>

                <PaymentMethodsTable paymentMethods={filtered} onEdit={openEdit} onDelete={handleDelete} onStatus={handleStatus} />
                <PaymentMethodFormModal isOpen={isModalOpen} onClose={closeModal} paymentMethod={editingMethod} />
            </div>
        </AppLayout>
    );
}