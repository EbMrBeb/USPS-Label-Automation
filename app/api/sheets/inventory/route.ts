import { NextResponse } from 'next/server';
import { getInventory } from '@/lib/googleSheets';

export async function GET() {
    try {
        const inventory = await getInventory();

        return NextResponse.json({
            success: true,
            inventory,
        });
    } catch (error) {
        console.error('Error in GET /api/sheets/inventory:', error);

        return NextResponse.json(
            {
                success: false,
                error: error instanceof Error ? error.message : 'Failed to fetch inventory',
            },
            { status: 500 }
        );
    }
}
