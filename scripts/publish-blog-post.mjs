/**
 * Reads a blog post from a JSON file and upserts it into MongoDB.
 * Usage: node scripts/publish-blog-post.mjs <path-to-post.json>
 */
import { MongoClient } from 'mongodb';
import { readFileSync } from 'fs';

const uri = process.env.MONGODB_URI
    ?? readEnvVar('MONGODB_URI');
const revalidateSecret = process.env.REVALIDATE_SECRET
    ?? readEnvVar('REVALIDATE_SECRET', { required: false });
const siteUrl = process.env.SITE_URL
    ?? readEnvVar('SITE_URL', { required: false })
    ?? 'https://teddyyee.dev';

function readEnvVar(name, { required = true } = {}) {
    try {
        const raw = readFileSync(new URL('../.env', import.meta.url), 'utf8');
        const match = raw.match(new RegExp(`^${name}=(.+)$`, 'm'));
        if (match) return match[1].trim();
    } catch { /* ignore */ }
    if (required) throw new Error(`${name} not found. Set it as an env var or in .env`);
    return undefined;
}

async function triggerRevalidate(path) {
    if (!revalidateSecret) {
        console.warn(`  ! REVALIDATE_SECRET not set, skipping revalidate for ${path}`);
        return;
    }
    try {
        const res = await fetch(`${siteUrl}/api/revalidate?secret=${revalidateSecret}&path=${encodeURIComponent(path)}`, { method: 'POST' });
        if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
        console.log(`  → revalidated ${path}`);
    } catch (err) {
        console.warn(`  ! Failed to revalidate ${path}: ${err.message}`);
    }
}

const jsonPath = process.argv[2];
if (!jsonPath) {
    console.error('Usage: node scripts/publish-blog-post.mjs <path-to-post.json>');
    process.exit(1);
}

const post = JSON.parse(readFileSync(jsonPath, 'utf8'));

// Validate required fields
const required = ['slug', 'title', 'date', 'tags', 'excerpt', 'content'];
for (const field of required) {
    if (!post[field]) {
        console.error(`Missing required field: ${field}`);
        process.exit(1);
    }
}

const client = new MongoClient(uri, { tls: true, tlsAllowInvalidCertificates: false });

try {
    await client.connect();
    const db = client.db('portfolio-site');
    const collection = db.collection('blogs');

    const result = await collection.replaceOne(
        { slug: post.slug },
        { ...post, published: post.published ?? true },
        { upsert: true }
    );

    if (result.upsertedCount > 0) {
        console.log(`✓ Published new post: "${post.title}"`);
        console.log(`  → /blog/${post.slug}`);
    } else {
        console.log(`✓ Updated existing post: "${post.title}"`);
        console.log(`  → /blog/${post.slug}`);
    }

    await triggerRevalidate('/blog');
    await triggerRevalidate(`/blog/${post.slug}`);
} finally {
    await client.close();
}
