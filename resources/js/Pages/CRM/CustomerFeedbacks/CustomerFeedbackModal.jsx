import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Save, MessageSquare, X } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function CustomerFeedbackModal({ isOpen, onClose, feedback = null, customers = [] }) {
    const isEdit = !!feedback;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        customer_id: '',
        rating: 5,
        type: 'suggestion',
        comments: '',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (feedback) {
                setData({
                    customer_id: feedback.customer_id || '',
                    rating: feedback.rating || 5,
                    type: feedback.type || 'suggestion',
                    comments: feedback.comments || '',
                });
            } else {
                reset();
                setData('rating', 5);
                setData('type', 'suggestion');
            }
        }
    }, [isOpen, feedback]);

    const submit = (e) => {
        e.preventDefault();
        const method = isEdit ? put : post;
        const url = isEdit 
            ? route('crm.customer-feedbacks.update', feedback.id) 
            : route('crm.customer-feedbacks.store');
        
        method(url, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset(); 
                onClose(); 
            } 
        });
    };

    return (
        <Modal 
            isOpen={isOpen} 
            onClose={onClose} 
            title={isEdit ? 'Edit Feedback' : 'Record Customer Feedback'} 
            size="md"
        >
            <form onSubmit={submit} className="space-y-4">


                <div className="grid grid-cols-1 gap-4">
                    <FormInput 
                        label="Customer (Optional)" 
                        type="select" 
                        value={data.customer_id} 
                        onChange={(v) => setData('customer_id', v)} 
                        error={errors.customer_id} 
                        options={[
                            { value: '', label: '— Walk-in / Unknown —' }, 
                            ...customers.map(c => ({ value: c.id, label: `${c.name} (${c.phone})` }))
                        ]} 
                    />
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Rating</label>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button 
                                    key={star} 
                                    type="button" 
                                    onClick={() => setData('rating', star)}
                                    className={`w-10 h-10 rounded-lg flex items-center justify-center text-2xl transition-all duration-200 ${
                                        data.rating >= star 
                                            ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 scale-110' 
                                            : 'text-gray-300 dark:text-gray-600 hover:text-yellow-400'
                                    }`}
                                >
                                    ★
                                </button>
                            ))}
                        </div>
                        {errors.rating && <p className="text-red-500 text-xs mt-1">{errors.rating}</p>}
                    </div>

                    <FormInput 
                        label="Feedback Type" 
                        type="select" 
                        value={data.type} 
                        onChange={(v) => setData('type', v)} 
                        error={errors.type} 
                        required 
                        options={[
                            { value: 'suggestion', label: 'Suggestion' }, 
                            { value: 'complaint', label: 'Complaint' }, 
                            { value: 'compliment', label: 'Compliment' }
                        ]} 
                    />
                    
                    <FormInput 
                        label="Comments" 
                        type="textarea" 
                        value={data.comments} 
                        onChange={(v) => setData('comments', v)} 
                        error={errors.comments} 
                        required 
                        rows={3} 
                        placeholder="Describe the feedback in detail..." 
                    />
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>
                        Cancel
                    </Button>
                    <Button type="submit" isLoading={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Submit'} Feedback
                    </Button>
                </div>
            </form>
        </Modal>
    );
}