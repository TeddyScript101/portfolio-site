import { NextResponse } from 'next/server';
import clientPromise from '@/lib/mongo';

const ALLOWED_TYPES = new Set(['project_click', 'blog_click', 'social_click', 'pageview']);

export async function POST(request: Request) {
    try {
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
