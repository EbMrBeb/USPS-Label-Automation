'use client';

import { useState } from 'react';
import ShippingDetailsModal from './ShippingDetailsModal';
import type { Order } from '@/lib/types';

interface OrderCardProps {
    order: Order;
    onLabelCreated: (orderNumber: string) => void;
    isCompleted?: boolean;
}

export default function OrderCard({ order, onLabelCreated, isCompleted = false }: OrderCardProps) {
    const [showShippingModal, setShowShippingModal] = useState(false);

    const handleCreateLabel = () => {
        setShowShippingModal(true);
    };

    return (
        <>
            <div className="card group">
                {/* Order Number Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className={`w-10 h-10 rounded-full ${isCompleted ? 'bg-gradient-to-br from-green-500 to-emerald-600' : 'bg-gradient-to-br from-blue-500 to-purple-600'} flex items-center justify-center`}>
                            <span className="text-white font-bold text-sm">#{order.orderNumber.slice(-4)}</span>
                        </div>
                        <div>
                            <p className="font-semibold text-sm text-gray-400">Order</p>
                            <p className="font-bold">{order.orderNumber}</p>
                        </div>
                    </div>

                    {!isCompleted && (
                        <button
                            onClick={handleCreateLabel}
                            className="btn btn-primary text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                            Create Label
                        </button>
                    )}
                </div>

                {/* Tracking Number (Completed Orders) */}
                {isCompleted && order.trackingNumber && (
                    <div className="mb-4 pb-4 border-b border-gray-700/50">
                        <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Tracking Number</p>
                        <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold text-green-400">{order.trackingNumber}</span>
                            <button
                                onClick={() => {
                                    navigator.clipboard.writeText(order.trackingNumber || '');
                                }}
                                className="text-gray-400 hover:text-white transition-colors"
                                title="Copy tracking number"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                </svg>
                            </button>
                        </div>
                    </div>
                )}

                {/* Recipient Info */}
                <div className="mb-4 pb-4 border-b border-gray-700/50">
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">Recipient</p>
                    <p className="font-semibold text-white">{order.recipientName}</p>
                    <p className="text-sm text-gray-400 mt-1">{order.addressLine1}</p>
                    {order.addressLine2 && (
                        <p className="text-sm text-gray-400">{order.addressLine2}</p>
                    )}
                    <p className="text-sm text-gray-400">
                        {order.city}, {order.state} {order.zipCode}
                    </p>
                </div>

                {/* Products */}
                <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wide mb-2">Items to Ship</p>
                    <ul className="space-y-2">
                        {order.products.map((product, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm">
                                <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full ${isCompleted ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'} text-xs font-bold flex-shrink-0`}>
                                    {product.quantity}
                                </span>
                                <span className="text-gray-300 leading-tight">{product.productName}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Action Button (Mobile - Pending Only) */}
                {!isCompleted && (
                    <button
                        onClick={handleCreateLabel}
                        className="btn btn-primary w-full mt-6 md:hidden"
                    >
                        Create Shipping Label
                    </button>
                )}
            </div>

            {showShippingModal && (
                <ShippingDetailsModal
                    order={order}
                    onClose={() => setShowShippingModal(false)}
                    onSuccess={() => {
                        setShowShippingModal(false);
                        onLabelCreated(order.orderNumber);
                    }}
                />
            )}
        </>
    );
}
