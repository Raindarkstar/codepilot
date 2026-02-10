import { NextResponse } from 'next/server';
import { getGlobalUsageStats } from '@/lib/claude-usage';

export async function GET() {
  try {
    const stats = getGlobalUsageStats();
    return NextResponse.json(stats);
  } catch (error) {
    console.error('[api/stats] Error:', error);
    return NextResponse.json({ error: 'Failed to fetch usage stats' }, { status: 500 });
  }
}
