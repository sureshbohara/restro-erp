import React, { useState, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import { Building2, Search, Plus, Info } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import BranchesTable from './BranchesTable';
import BranchFormModal from './BranchFormModal';

export default function BranchesIndex({ branches = {}, types = [] }) {
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingBranch, setEditingBranch] = useState(null);

    const list = useMemo(() => branches?.data ?? [], [branches]);

    const filtered = useMemo(() => {
        const term = search.trim().toLowerCase();
        if (!term) return list;
        return list.filter(b =>
            b.name?.toLowerCase().includes(term) ||
            b.code?.toLowerCase().includes(term) ||
            b.type?.toLowerCase().includes(term)
        );
    }, [list, search]);

    const openCreate = () => { 
        setEditingBranch(null); 
        setIsModalOpen(true); 
    };
    
    const openEdit = (branch) => { 
        setEditingBranch(branch); 
        setIsModalOpen(true); 
    };
    
    const closeModal = () => { 
        setIsModalOpen(false); 
        setEditingBranch(null); 
    };

    const handleDelete = (branch) => {
        if (window.confirm(`Are you sure you want to delete "${branch.name}"?`)) {
            router.delete(route('branch.branches.destroy', branch.id), { preserveScroll: true });
        }
    };

    const handleStatus = (id, currentStatus) => {
        router.post(route('branch.branches.status', id), { 
            status: currentStatus === 'active' ? 'inactive' : 'active' 
        }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Branches" />
            <div className="space-y-4">
                

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <Breadcrumb 
                        title="Organization & HR" 
                        subTitle="Branches" 
                        breadcrumbItems={[
                            { label: 'Dashboard', href: route('dashboard.index') },
                            { label: 'Branches', href: route('branch.branches.index') },
                        ]} 
                    />
                    <Button variant="primary" size="md" onClick={openCreate}>
                        <Plus className="w-4 h-4 mr-1.5" /> Add Branch
                    </Button>
                </div>

        
                <div className="flex items-start gap-3 p-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg">
                    <Info className="w-5 h-5 text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" />
                    <div>
                        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                            Manage Organization Branches
                        </p>
                        <p className="text-sm text-emerald-700 dark:text-emerald-400 mt-1">
                            Configure branch details, tax rates, service charges, and specific settings like receipt footers and printer IPs from here.
                        </p>
                    </div>
                </div>

     
                <div className="card p-4">
                    <div className="relative max-w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search by name, code or type..." 
                            value={search} 
                            onChange={(e) => setSearch(e.target.value)} 
                            className="inputClass pl-10" 
                        />
                    </div>
                </div>

                {/* 4. Data Table */}
                <BranchesTable 
                    branches={filtered} 
                    onEdit={openEdit} 
                    onDelete={handleDelete} 
                    onStatus={handleStatus} 
                />
                
                {/* 5. Create/Edit Modal */}
                <BranchFormModal 
                    isOpen={isModalOpen} 
                    onClose={closeModal} 
                    branch={editingBranch} 
                    types={types} 
                />
            </div>
        </AppLayout>
    );
}