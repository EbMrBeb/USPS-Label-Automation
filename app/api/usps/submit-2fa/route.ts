import { NextResponse } from 'next/server';
import { AutomationManager } from '@/lib/services/AutomationManager';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { code } = body;

        if (!code) return NextResponse.json({ success: false, error: 'Code required' }, { status: 400 });

        await AutomationManager.getInstance().submit2FACode(code);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ success: false, error: 'Failed to submit code' }, { status: 500 });
    }
}
