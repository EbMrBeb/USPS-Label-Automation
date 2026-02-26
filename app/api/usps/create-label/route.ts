import { NextRequest, NextResponse } from 'next/server';

import { updateStatus } from '@/lib/statusStore';
import type { Order, USPSCredentials, Dimensions, AutomationStep } from '@/lib/types';
import { AutomationManager } from '@/lib/services/AutomationManager';

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { order, weight, dimensions, credentials } = body as {
            order: Order;
            weight: string;
            dimensions: Dimensions;
            credentials: USPSCredentials;
        };

        if (!order || !weight || !credentials) {
            return NextResponse.json(
                { success: false, error: 'Missing required fields' },
                { status: 400 }
            );
        }

        const orderId = order.orderNumber;

        // Initialize status
        updateStatus(orderId, 'INITIALIZING', 'Request received, starting automation...');

        // Start automation via Manager
        const manager = AutomationManager.getInstance();

        // Fire and forget - status will be polled
        manager.start(order.orderNumber, order, weight, dimensions, credentials).catch(err => {
            console.error('Background automation failed:', err);
            updateStatus(orderId, 'FAILED', undefined, err instanceof Error ? err.message : String(err));
        });

        return NextResponse.json({
            success: true,
            orderId: orderId,
            message: 'Automation started in background'
        });

    } catch (error) {
        console.error('Error in POST /api/usps/create-label:', error);
        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred',
            },
            { status: 500 }
        );
    }
}
