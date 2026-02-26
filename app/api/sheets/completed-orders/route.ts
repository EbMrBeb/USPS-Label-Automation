import { NextResponse } from 'next/server';
import { getCompletedOrders } from '@/lib/googleSheets';

export async function GET() {
    try {
        const orders = await getCompletedOrders();

        return NextResponse.json({
            success: true,
            orders,
        });
    } catch (error) {
        console.error('Error in GET /api/sheets/completed-orders:', error);

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to fetch orders',
            },
            { status: 500 }
        );
    }
}
