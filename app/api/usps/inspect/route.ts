import { NextResponse } from 'next/server';
import { AutomationManager } from '@/lib/services/AutomationManager';

export async function POST() {
    try {
        await AutomationManager.getInstance().signalInspectPage();
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to inspect page' }, { status: 500 });
    }
}
