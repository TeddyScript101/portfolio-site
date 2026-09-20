import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongo';

const ALLOWED_TYPES = new Set(['project_click', 'blog_click', 'social_click', 'pageview']);

function isSelfTraffic(request: Request): boolean {
    const allowedIps = (process.env.SELF_TRAFFIC_IPS ?? '')
        .split(',')
        .map((ip) => ip.trim())
        .filter(Boolean);
    if (allowedIps.length === 0) return false;

    const forwardedFor = request.headers.get('x-forwarded-for');
    const ip = forwardedFor?.split(',')[0].trim() ?? request.headers.get('x-real-ip');
    return ip !== null && allowedIps.includes(ip);
}

export async function POST(request: Request) {
    try {
        // Server-side backstop: survives clearing browser data, unlike the
        // localStorage opt-out flag set via ?notrack=1.
        if (isSelfTraffic(request)) {
            return NextResponse.json({ ok: true });
        }

        const body = await request.json();
        const { type, slug, label } = body as { type?: string; slug?: string; label?: string };

        if (!type || !slug || !ALLOWED_TYPES.has(type)) {
            return NextResponse.json({ error: 'Invalid event' }, { status: 400 });
        }

        const client = await clientPromise;
        const db = client.db('portfolio-site');
        await db.collection('events').insertOne({
            type,
            slug,
            label: label ?? null,
            timestamp: new Date(),
        });

        return NextResponse.json({ ok: true });
    } catch {
        return NextResponse.json({ error: 'Failed to record event' }, { status: 500 });
    }
}
