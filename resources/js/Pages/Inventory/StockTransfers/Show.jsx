import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowLeft, ArrowLeftRight, CheckCircle, Truck, Calendar } from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';

const STATUS_CONFIG = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    in_transit: { label: 'In Transit', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    received: { label: 'Received', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' },
};

const fmtDate = (d) => d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const fmtNum = (v) => Number(v ?? 0).toLocaleString(undefined, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

export default function StockTransferShow({ transfer }) {
    const [showReceiveModal, setShowReceiveModal] = useState(false);
    const [receiveItems, setReceiveItems] = useState([]);
    const [processing, setProcessing] = useState(false);

    const statusConfig = STATUS_CONFIG[transfer.status] || STATUS_CONFIG.draft;

    const handleSend = () => {
        if (window.confirm('Are you sure you want to send this transfer?')) {
            router.post(route('inventory.stock-transfers.send', transfer.id), {}, { preserveScroll: true });
        }
    };

    const openReceiveModal = () => {
        setReceiveItems(transfer.items.map((item) => ({ item_id: item.item_id, quantity: Number(item.sent_quantity) })));
        setShowReceiveModal(true);
    };

    const handleReceive = () => {
        setProcessing(true);
        router.post(route('inventory.stock-transfers.receive', transfer.id), { items: receiveItems }, {
            preserveScroll: true,
            onSuccess: () => { setShowReceiveModal(false); setProcessing(false); },
            onFinish: () => setProcessing(false),
        });
    };

    const updateReceiveItem = (index, value) => {
        const updated = [...receiveItems];
        updated[index] = { ...updated[index], quantity: parseFloat(value) || 0 };
        setReceiveItems(updated);
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Stock Transfers', href: route('inventory.stock-transfers.index') },
        { label: transfer.transfer_no, href: '#' },
    ];

    const totalItems = transfer.items?.length || 0;
    const totalSent = transfer.items?.reduce((sum, item) => sum + Number(item.sent_quantity || 0), 0) || 0;
    const totalReceived = transfer.items?.reduce((sum, item) => sum + Number(item.received_quantity || 0), 0) || 0;

    return (
        <AppLayout>
            <Head title={`Transfer: ${transfer.transfer_no}`} />
            <div className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <Breadcrumb title="Stock Transfer" subTitle={transfer.transfer_no} breadcrumbItems={breadcrumbItems} />
                    <div className="flex gap-2">
                        <Link href={route('inventory.stock-transfers.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>
                        {transfer.status === 'draft' && (
                            <Button variant="primary" size="sm" onClick={handleSend}>
                                <Truck className="w-4 h-4 mr-1.5" /> Send Transfer
                            </Button>
                        )}
                        {transfer.status === 'in_transit' && (
                            <Button variant="primary" size="sm" onClick={openReceiveModal}>
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Receive Items
                            </Button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard label="Total Items" value={totalItems} icon={ArrowLeftRight} color="blue" />
                    <StatCard label="Total Sent" value={fmtNum(totalSent)} icon={Truck} color="purple" />
                    <StatCard label="Total Received" value={fmtNum(totalReceived)} icon={CheckCircle} color="emerald" />
                    <StatCard label="Status" value={statusConfig.label} icon={Calendar} color={transfer.status === 'received' ? 'emerald' : transfer.status === 'cancelled' ? 'red' : 'amber'} />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
                                Transfer Items ({totalItems})
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                        <tr>
                                            <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item</th>
                                            <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Sent</th>
                                            <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Received</th>
                                            <th className="text-center py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                        {transfer.items?.map((item) => {
                                            const sent = Number(item.sent_quantity || 0);
                                            const received = Number(item.received_quantity || 0);
                                            const isComplete = received >= sent;
                                            return (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                    <td className="py-2 px-3">
                                                        <p className="font-medium text-gray-900 dark:text-white text-sm">{item.item?.name || 'Unknown'}</p>
                                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">{item.item?.sku || '—'}</p>
                                                    </td>
                                                    <td className="py-2 px-2 text-center font-mono text-gray-700 dark:text-gray-300">{fmtNum(sent)}</td>
                                                    <td className="py-2 px-2 text-center font-mono text-gray-700 dark:text-gray-300">{fmtNum(received)}</td>
                                                    <td className="py-2 px-3 text-center">
                                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${isComplete ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : received > 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'}`}>
                                                            {isComplete ? 'Complete' : received > 0 ? 'Partial' : 'Pending'}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <ArrowLeftRight className="w-4 h-4 text-purple-600" />
                                Transfer Information
                            </h3>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="Transfer No" value={transfer.transfer_no} />
                                <InfoRow label="From Store" value={transfer.from_store?.name || '—'} />
                                <InfoRow label="To Store" value={transfer.to_store?.name || '—'} />
                                <InfoRow label="Transfer Date" value={fmtDate(transfer.transfer_date)} />
                                <InfoRow
                                    label="Status"
                                    value={
                                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium capitalize ${statusConfig.cls}`}>
                                            {statusConfig.label}
                                        </span>
                                    }
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <Modal isOpen={showReceiveModal} onClose={() => setShowReceiveModal(false)} title="Receive Transfer Items" size="md">
                <div className="space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-400">Enter the actual quantities received for each item.</p>
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                        {transfer.items?.map((item, index) => (
                            <div key={index} className="p-3 bg-gray-50 dark:bg-slate-800/50 rounded-lg border border-gray-200 dark:border-slate-700">
                                <div className="flex items-center justify-between mb-2">
                                    <div>
                                        <p className="font-medium text-sm text-gray-900 dark:text-white">{item.item?.name}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Sent: {fmtNum(item.sent_quantity)}</p>
                                    </div>
                                </div>
                                <input
                                    type="number"
                                    step="0.001"
                                    min="0"
                                    max={Number(item.sent_quantity)}
                                    value={receiveItems[index]?.quantity || 0}
                                    onChange={(e) => updateReceiveItem(index, e.target.value)}
                                    className="inputClass"
                                    placeholder="Received quantity"
                                />
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-2 pt-2">
                        <Button variant="secondary" onClick={() => setShowReceiveModal(false)} className="flex-1" disabled={processing}>Cancel</Button>
                        <Button variant="primary" onClick={handleReceive} isLoading={processing} className="flex-1">Confirm Receive</Button>
                    </div>
                </div>
            </Modal>
        </AppLayout>
    );
}

function StatCard({ label, value, icon: Icon, color = 'emerald' }) {
    const colorClasses = {
        emerald: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400',
        blue: 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800 text-blue-600 dark:text-blue-400',
        purple: 'bg-purple-50 dark:bg-purple-900/20 border-purple-200 dark:border-purple-800 text-purple-600 dark:text-purple-400',
        amber: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400',
        red: 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400',
    };
    return (
        <div className={`card p-4 border-l-4 ${colorClasses[color]} flex items-center justify-between`}>
            <div>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
            </div>
            <Icon className="w-8 h-8 opacity-20" />
        </div>
    );
}

function InfoRow({ label, value }) {
    return (
        <div className="flex justify-between items-center gap-2 py-1 border-b border-gray-100 dark:border-slate-800 last:border-0">
            <span className="text-gray-500 dark:text-gray-400 text-xs">{label}</span>
            <div className="text-right text-gray-900 dark:text-white text-xs">{value}</div>
        </div>
    );
}