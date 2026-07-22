/**
 * Upserts the 3D City Showcase project.
 * Usage: node scripts/add-3d-city-project.mjs
 */
import { MongoClient } from 'mongodb';
import { readFileSync } from 'fs';

const uri =
    process.env.MONGODB_URI ??
    (() => {
        const raw = readFileSync(new URL('../.env', import.meta.url), 'utf8');
        const match = raw.match(/^MONGODB_URI=(.+)$/m);
        if (match) return match[1].trim();
        throw new Error('MONGODB_URI not found');
    })();

const client = new MongoClient(uri, { tls: true });

const CITY_PROJECT = {
    slug: '3d-city-showcase',
    title: '3D City Showcase',
    description:
        'A procedurally generated 3D city built with Three.js. A grid of intersections, roads, buildings, and street furniture is laid out from a seeded PRNG, populated with driving traffic that follows left-hand lane rules and shares speed within a lane to avoid rear-end collisions on the closed loop. Four camera modes: an auto-rotating orbit view, a scripted multi-viewpoint tour, a car-follow chase cam, and a fully free static view.',
    thumbnail: '/projects/3d-city-showcase.png',
    demoUrls: [
        { label: 'Live Demo', url: 'https://3d-city-showcase.vercel.app/' },
    ],
    githubUrl: 'https://github.com/TeddyScript101/3d-city-showcase',
    techStack: ['Three.js', 'TypeScript', 'Vite'],
    relatedBlogs: [],
    order: 6,
};

try {
    await client.connect();
    const db = client.db('portfolio-site');
    const projects = db.collection('projects');
    const r = await projects.updateOne(
        { slug: CITY_PROJECT.slug },
        { $set: CITY_PROJECT },
        { upsert: true }
    );
    console.log(r.upsertedCount ? '✓ Inserted project' : '✓ Updated project', CITY_PROJECT.title);
} finally {
    await client.close();
}
