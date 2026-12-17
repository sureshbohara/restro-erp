import React, { useEffect } from 'react';
import { useForm } from '@inertiajs/react';
import { Calendar, Save } from 'lucide-react';
import Modal from '@/Components/Shared/Modal';
import FormInput from '@/Components/Shared/FormInput';
import Button from '@/Components/Shared/Button';

export default function ReservationFormModal({ isOpen, onClose, reservation = null, tables = [], customers = [] }) {
    const isEdit = !!reservation;

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        customer_name: '',
        phone: '',
        table_id: '',
        guests: 1,
        reservation_date: new Date().toISOString().split('T')[0],
        reservation_time: '19:00',
        notes: '',
    });

    useEffect(() => {
        if (isOpen) {
            clearErrors();
            if (reservation) {
                setData({
                    customer_name: reservation.customer_name || '',
                    phone: reservation.phone || '',
                    table_id: reservation.table_id || '',
                    guests: reservation.guests || 1,
                    reservation_date: reservation.reservation_date || new Date().toISOString().split('T')[0],
                    reservation_time: reservation.reservation_time || '19:00',
                    notes: reservation.notes || '',
                });
            } else {
                reset();
            }
        }
    }, [isOpen, reservation]);

    const submit = (e) => {
        e.preventDefault();
        const url = isEdit ? route('table.reservations.update', reservation.id) : route('table.reservations.store');
        const method = isEdit ? put : post;
        
        method(url, data, { 
            preserveScroll: true, 
            onSuccess: () => { 
                reset(); 
                onClose(); 
            } 
        });
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Reservation' : 'New Reservation'} size="lg">
            <form onSubmit={submit} className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-primary-50 dark:bg-primary-900/20 border border-primary-200 dark:border-primary-800 rounded-lg">
                    <Calendar className="w-5 h-5 text-primary-600 dark:text-primary-400" />
                    <p className="text-sm text-primary-700 dark:text-primary-300">Book a table for your valued customers.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                        label="Customer Name" 
                        value={data.customer_name} 
                        onChange={(v) => setData('customer_name', v)} 
                        error={errors.customer_name} 
                        required 
                        placeholder="John Doe" 
                    />
                    <FormInput 
                        label="Phone" 
                        value={data.phone} 
                        onChange={(v) => setData('phone', v)} 
                        error={errors.phone} 
                        required 
                        placeholder="9841234567" 
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                        label="Table" 
                        type="select" 
                        value={data.table_id} 
                        onChange={(v) => setData('table_id', v)} 
                        error={errors.table_id}
                        options={[
                            { value: '', label: 'Not Assigned' }, 
                            ...tables.map((t) => ({ value: t.id, label: `${t.name} (${t.capacity} seats)` }))
                        ]} 
                    />
                    <FormInput 
                        label="Guests" 
                        type="number" 
                        value={data.guests} 
                        onChange={(v) => setData('guests', v)} 
                        error={errors.guests}
                        required 
                        placeholder="1" 
                    />
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <FormInput 
                        label="Date" 
                        type="date" 
                        value={data.reservation_date} 
                        onChange={(v) => setData('reservation_date', v)} 
                        error={errors.reservation_date}
                        required 
                    />
                    <FormInput 
                        label="Time" 
                        type="time" 
                        value={data.reservation_time} 
                        onChange={(v) => setData('reservation_time', v)} 
                        error={errors.reservation_time}
                        required 
                    />
                </div>

                <FormInput 
                    label="Notes" 
                    type="textarea" 
                    value={data.notes} 
                    onChange={(v) => setData('notes', v)} 
                    error={errors.notes}
                    placeholder="Special requests, birthday, allergies, etc." 
                    rows={3} 
                />

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-200 dark:border-slate-700">
                    <Button type="button" variant="secondary" onClick={onClose} disabled={processing}>Cancel</Button>
                    <Button type="submit" variant="primary" isLoading={processing} disabled={processing}>
                        <Save className="w-4 h-4 mr-1.5" /> {isEdit ? 'Update' : 'Create'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
}