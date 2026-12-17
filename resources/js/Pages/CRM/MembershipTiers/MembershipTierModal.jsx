import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, Shield, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function MembershipTierModal({ isOpen, onClose, tier = null }) {
    const isEdit = !!tier;
    
    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        name: '',
        min_spend: 0,
        discount_percent: 0,
        points_multiplier: 1,
        is_active: true,
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            
            if (tier) {
                setData({
                    name: tier.name || '',
                    min_spend: tier.min_spend || 0,
                    discount_percent: tier.discount_percent || 0,
                    points_multiplier: tier.points_multiplier || 1,
                    is_active: tier.is_active ?? true,
                });
            } else {
                reset();
                setData({
                    name: '',
                    min_spend: 0,
                    discount_percent: 0,
                    points_multiplier: 1,
                    is_active: true,
                });
            }
        }
    }, [isOpen, tier]); 

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit ? route('crm.membership-tiers.update', tier.id) : route('crm.membership-tiers.store');
        
        method(url, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset(); 
                onClose(); 
            } 
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Tier' : 'Add Tier'} size="md">
            <form onSubmit={submit} className="space-y-4">

                <div className="grid grid-cols-1 gap-4">
                    <FormInput 
                        label="Tier Name" 
                        value={data.name} 
                        onChange={(v) => setData('name', v)} 
                        error={errors.name} 
                        required 
                        placeholder="e.g., Gold, Platinum" 
                    />
                    <FormInput 
                        label="Minimum Spend (Rs.)" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        value={data.min_spend} 
                        onChange={(v) => setData('min_spend', v)} 
                        error={errors.min_spend} 
                        required 
                    />
                    <FormInput 
                        label="Discount Percentage (%)" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        max="100" 
                        value={data.discount_percent} 
                        onChange={(v) => setData('discount_percent', v)} 
                        error={errors.discount_percent} 
                        required 
                    />
                    <FormInput 
                        label="Points Multiplier (x)" 
                        type="number" 
                        step="0.01" 
                        min="0" 
                        value={data.points_multiplier} 
                        onChange={(v) => setData('points_multiplier', v)} 
                        error={errors.points_multiplier} 
                        required 
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}