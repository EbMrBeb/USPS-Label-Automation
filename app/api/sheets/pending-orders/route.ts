import { NextResponse } from 'next/server';
import { getPendingOrders } from '@/lib/googleSheets';

export async function GET() {
    try {
        const orders = await getPendingOrders();

        return NextResponse.json({
            success: true,
            orders,
        });
    } catch (error) {
        console.error('Error in GET /api/sheets/pending-orders:', error);

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to fetch orders',
            },
            { status: 500 }
        );
    }
}
