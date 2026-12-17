import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    ArrowLeft,
    PackageCheck,
    CheckCircle,
    Truck,
    FileText,
    Store,
    Calendar,
    User,
    AlertTriangle,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import Breadcrumb from '@/Components/Shared/Breadcrumb';
import Button from '@/Components/Shared/Button';
import Modal from '@/Components/Shared/Modal';

const STATUS_CONFIG = {
    draft: { label: 'Draft', cls: 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300' },
    approved: { label: 'Approved', cls: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
    posted: { label: 'Posted', cls: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' },
};

const fmtDate = (d) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

export default function GrnShow({ grn }) {
    const [showActionModal, setShowActionModal] = useState(null);
    const [processing, setProcessing] = useState(false);

    const statusConfig = STATUS_CONFIG[grn.status] || STATUS_CONFIG.draft;

    const handleApprove = () => {
        setProcessing(true);
        router.post(route('purchase.grns.approve', grn.id), {}, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setShowActionModal(null);
            },
        });
    };

    const handlePost = () => {
        setProcessing(true);
        router.post(route('purchase.grns.post', grn.id), {}, {
            preserveScroll: true,
            onFinish: () => {
                setProcessing(false);
                setShowActionModal(null);
            },
        });
    };

    const breadcrumbItems = [
        { label: 'Dashboard', href: route('dashboard.index') },
        { label: 'Goods Receipts', href: route('purchase.grns.index') },
        { label: grn.grn_number, href: '#' },
    ];

    const totalReceived = grn.items?.reduce(
        (sum, item) => sum + Number(item.received_quantity || 0),
        0
    ) || 0;
    const totalAccepted = grn.items?.reduce(
        (sum, item) => sum + Number(item.accepted_quantity || 0),
        0
    ) || 0;
    const totalRejected = grn.items?.reduce(
        (sum, item) => sum + Number(item.rejected_quantity || 0),
        0
    ) || 0;

    return (
        <AppLayout>
            <Head title={`GRN: ${grn.grn_number}`} />

            <div className="space-y-3 print:space-y-0">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 print:hidden">
                    <Breadcrumb
                        title="Goods Receipt Note"
                        subTitle={grn.grn_number}
                        breadcrumbItems={breadcrumbItems}
                    />

                    <div className="flex gap-2">
                        <Link href={route('purchase.grns.index')}>
                            <Button variant="secondary" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-1.5" /> Back
                            </Button>
                        </Link>

                        {grn.status === 'draft' && (
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => setShowActionModal('approve')}
                            >
                                <CheckCircle className="w-4 h-4 mr-1.5" /> Approve
                            </Button>
                        )}

                        {grn.status === 'approved' && (
                            <Button
                                variant="primary"
                                size="sm"
                                onClick={() => setShowActionModal('post')}
                                className="!bg-emerald-600 hover:!bg-emerald-700"
                            >
                                <Truck className="w-4 h-4 mr-1.5" /> Post to Inventory
                            </Button>
                        )}

                        {grn.status === 'posted' && (
                            <Link href={route('purchase.purchase-orders.show', grn.purchase_order?.id)}>
                                <Button variant="secondary" size="sm">
                                    <FileText className="w-4 h-4 mr-1.5" /> View PO
                                </Button>
                            </Link>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <StatCard
                        label="Total Received"
                        value={totalReceived.toFixed(3)}
                        icon={PackageCheck}
                        color="blue"
                    />
                    <StatCard
                        label="Total Accepted"
                        value={totalAccepted.toFixed(3)}
                        icon={CheckCircle}
                        color="emerald"
                    />
                    <StatCard
                        label="Total Rejected"
                        value={totalRejected.toFixed(3)}
                        icon={AlertTriangle}
                        color={totalRejected > 0 ? 'red' : 'gray'}
                    />
                    <StatCard
                        label="Status"
                        value={statusConfig.label}
                        icon={FileText}
                        color={grn.status === 'posted' ? 'emerald' : grn.status === 'approved' ? 'blue' : 'gray'}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
                    <div className="lg:col-span-2 space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <PackageCheck className="w-4 h-4 text-emerald-600" />
                                Received Items ({grn.items?.length || 0})
                            </h3>

                            {grn.items?.length === 0 ? (
                                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                                    <PackageCheck className="w-12 h-12 mx-auto mb-2 opacity-30" />
                                    <p className="text-sm">No items in this GRN.</p>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-gray-50 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700">
                                            <tr>
                                                <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Item</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Received</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Accepted</th>
                                                <th className="text-center py-2 px-2 font-medium text-gray-600 dark:text-gray-400 text-xs">Rejected</th>
                                                <th className="text-left py-2 px-3 font-medium text-gray-600 dark:text-gray-400 text-xs">Remarks</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-100 dark:divide-slate-700">
                                            {grn.items?.map((item) => (
                                                <tr key={item.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                                    <td className="py-2 px-3">
                                                        <p className="font-medium text-gray-900 dark:text-white text-sm">
                                                            {item.po_item?.item?.name || 'Unknown'}
                                                        </p>
                                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono">
                                                            {item.po_item?.item?.sku || '—'}
                                                        </p>
                                                    </td>
                                                    <td className="py-2 px-2 text-center font-mono text-gray-700 dark:text-gray-300">
                                                        {Number(item.received_quantity).toFixed(3)}
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
                                                            {Number(item.accepted_quantity).toFixed(3)}
                                                        </span>
                                                    </td>
                                                    <td className="py-2 px-2 text-center">
                                                        {Number(item.rejected_quantity) > 0 ? (
                                                            <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-mono font-medium bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400">
                                                                {Number(item.rejected_quantity).toFixed(3)}
                                                            </span>
                                                        ) : (
                                                            <span className="text-gray-400">0</span>
                                                        )}
                                                    </td>
                                                    <td className="py-2 px-3 text-xs text-gray-600 dark:text-gray-400 italic">
                                                        {item.remarks || '—'}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {grn.remarks && (
                            <div className="card p-4">
                                <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-2 flex items-center gap-1.5">
                                    <FileText className="w-4 h-4 text-blue-600" />
                                    Remarks
                                </h3>
                                <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                    {grn.remarks}
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="space-y-3">
                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <FileText className="w-4 h-4 text-purple-600" />
                                Linked Purchase Order
                            </h3>
                            {grn.purchase_order ? (
                                <Link
                                    href={route('purchase.purchase-orders.show', grn.purchase_order.id)}
                                    className="block p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800 hover:border-purple-400 transition-colors"
                                >
                                    <p className="font-mono font-bold text-purple-700 dark:text-purple-300">
                                        {grn.purchase_order.po_number}
                                    </p>
                                    <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
                                        Supplier: {grn.purchase_order.supplier?.name || '—'}
                                    </p>
                                </Link>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400 italic">No PO linked.</p>
                            )}
                        </div>

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Store className="w-4 h-4 text-blue-600" />
                                Store Information
                            </h3>
                            {grn.store ? (
                                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                                    <p className="font-bold text-blue-700 dark:text-blue-300">
                                        {grn.store.name}
                                    </p>
                                    <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                        Code: {grn.store.code} | Type: {grn.store.type}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400 italic">No store linked.</p>
                            )}
                        </div>

                        <div className="card p-4">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-white mb-3 flex items-center gap-1.5">
                                <Calendar className="w-4 h-4 text-gray-600" />
                                GRN Information
                            </h3>
                            <div className="space-y-2 text-sm">
                                <InfoRow label="GRN Number" value={grn.grn_number} />
                                <InfoRow label="Receive Date" value={fmtDate(grn.receive_date)} />
                                <InfoRow label="Challan No" value={grn.challan_number || '—'} />
                         
                                {grn.receiver && (
                                    <InfoRow
                                        label="Received By"
                                        value={
                                            <span className="flex items-center gap-1">
                                                <User className="w-3 h-3" /> {grn.receiver.name}
                                            </span>
                                        }
                                    />
                                )}
                            </div>
                        </div>

                        {grn.status === 'approved' && (
                            <div className="card p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium text-amber-800 dark:text-amber-300">
                                            Ready to Post
                                        </p>
                                        <p className="text-xs text-amber-700 dark:text-amber-400 mt-1">
                                            Posting this GRN will update inventory stock automatically.
                                        </p>
                                        <Button
                                            variant="primary"
                                            size="sm"
                                            onClick={() => setShowActionModal('post')}
                                            className="mt-2 !bg-amber-600 hover:!bg-amber-700"
                                        >
                                            <Truck className="w-4 h-4 mr-1.5" /> Post to Inventory
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <Modal
                isOpen={showActionModal === 'approve'}
                onClose={() => setShowActionModal(null)}
                title="Approve GRN"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Are you sure you want to approve <strong>{grn.grn_number}</strong>?
                    </p>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setShowActionModal(null)} className="flex-1" disabled={processing}>
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handleApprove}
                            isLoading={processing}
                            className="flex-1 !bg-blue-600 hover:!bg-blue-700"
                        >
                            Confirm Approve
                        </Button>
                    </div>
                </div>
            </Modal>

            <Modal
                isOpen={showActionModal === 'post'}
                onClose={() => setShowActionModal(null)}
                title="Post GRN to Inventory"
                size="sm"
            >
                <div className="space-y-3">
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        Posting this GRN will <strong>update inventory stock</strong> for {totalAccepted.toFixed(3)} units. This action cannot be undone.
                    </p>
                    <div className="flex gap-2">
                        <Button variant="secondary" onClick={() => setShowActionModal(null)} className="flex-1" disabled={processing}>
                            Cancel
                        </Button>
                        <Button
                            variant="primary"
                            onClick={handlePost}
                            isLoading={processing}
                            className="flex-1 !bg-emerald-600 hover:!bg-emerald-700"
                        >
                            Confirm Post
                        </Button>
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
        gray: 'bg-gray-50 dark:bg-gray-900/20 border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400',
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