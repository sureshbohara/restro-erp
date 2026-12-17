import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Search, Shield, Plus } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Pagination from '@/Components/Shared/Pagination';
import MembershipTiersTable from './MembershipTiersTable';
import MembershipTierModal from './MembershipTierModal';

export default function MembershipTiersIndex({ tiers = {}, filters = {} }) {
    const [search, setSearch] = useState(filters.search || '');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingTier, setEditingTier] = useState(null);
    
    const tierList = useMemo(() => tiers?.data ?? [], [tiers]);

    const openCreate = () => { 
        setEditingTier(null); 
        setIsModalOpen(true); 
    };
    
    const openEdit = (tier) => { 
        setEditingTier(tier); 
        setIsModalOpen(true); 
    };
    
    const closeModal = () => { 
        setIsModalOpen(false); 
        setEditingTier(null); 
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this tier?')) {
            router.delete(route('crm.membership-tiers.destroy', id), { preserveScroll: true });
        }
    };

    // ⭐ NEW: Status Toggle Handler
    const handleStatus = (id, currentStatus) => {
        router.post(
            route('crm.membership-tiers.status', id),
            { is_active: !currentStatus },
            { preserveScroll: true }
        );
    };

    return (
        <AppLayout>
            <Head title="Membership Tiers" />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="CRM" 
                        subTitle="Membership Tiers" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') }, 
                            { label: 'Tiers', href: route('crm.membership-tiers.index') }
                        ]} 
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Tier
                    </Button>
                </div>
                
                <div className="card p-4">
                    <div className="relative w-full md:w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search tiers..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            onKeyDown={(e) => e.key === 'Enter' && router.get(route('crm.membership-tiers.index'), { search: search.trim() }, { preserveState: true })} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>
                
                <div className="card overflow-hidden">
                    <MembershipTiersTable 
                        tiers={tierList} 
                        onEdit={openEdit} 
                        onDelete={handleDelete} 
                        onStatus={handleStatus} 
                    />
                    <Pagination links={tiers.links} from={tiers.from} to={tiers.to} total={tiers.total} />
                </div>
                
                <MembershipTierModal isOpen={isModalOpen} onClose={closeModal} tier={editingTier} />
            </div>
        </AppLayout>
    );
}