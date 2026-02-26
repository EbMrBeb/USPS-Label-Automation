'use client';

import { useState } from 'react';
import OrderCard from './OrderCard';
import type { Order } from '@/lib/types';

interface OrderListProps {
    orders: Order[];
    onLabelCreated: (orderNumber: string) => void;
    isCompleted?: boolean;
}

export default function OrderList({ orders, onLabelCreated, isCompleted = false }: OrderListProps) {
    return (
        <div>
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-semibold">
                    {isCompleted ? 'Completed Orders' : 'Pending Orders'}
                    <span className={`ml-3 text-lg ${isCompleted ? 'text-green-400' : 'text-blue-400'}`}>
                        ({orders.length})
                    </span>
                </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {orders.map((order, index) => (
                    <div
                        key={order.orderNumber}
                        className="animate-fadeInUp"
                        style={{ animationDelay: `${index * 0.05}s` }}
                    >
                        <OrderCard
                            order={order}
                            onLabelCreated={onLabelCreated}
                            isCompleted={isCompleted}
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
