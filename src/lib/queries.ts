import { cache } from 'react';
import clientPromise from '@/lib/mongo';
import type { BlogPost } from '@/app/type/blogPost';
import type { ProfileData } from '@/app/type/profileData';
import type { Project } from '@/app/type/project';

function calcReadTime(content: string): number {
    const wordCount = content.trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / 200));
}

export async function getProfile(): Promise<ProfileData | null> {
    const client = await clientPromise;
    const db = client.db('portfolio-site');
    const doc = await db.collection('profiles').findOne({});

    if (!doc) return null;

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, ...profileData } = doc;
    return profileData as unknown as ProfileData;
}

export async function getProjects(): Promise<Project[]> {
    const client = await clientPromise;
    const db = client.db('portfolio-site');
    const projects = await db.collection('projects').find({}).sort({ order: 1 }).toArray();

    return projects.map((p) => ({ ...p, _id: p._id.toString() })) as unknown as Project[];
}

export async function getPublishedPosts(): Promise<BlogPost[]> {
    const client = await clientPromise;
    const db = client.db('portfolio-site');
    const rawPosts = await db
        .collection('blogs')
        .find({ published: true })
        .sort({ date: -1 })
        .toArray();

    return rawPosts.map((post) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { content: _content, ...rest } = post;
        return { ...rest, _id: post._id.toString(), readTime: calcReadTime(post.content ?? '') };
    }) as unknown as BlogPost[];
}

// Wrapped in React's cache() so generateMetadata and the page component
// (both called for the same request) share one DB lookup instead of two.
export const getPostBySlug = cache(async (slug: string): Promise<BlogPost | null> => {
    const client = await clientPromise;
    const db = client.db('portfolio-site');
    const post = await db.collection('blogs').findOne({ slug, published: true });

    if (!post) return null;

    return { ...post, _id: post._id.toString() } as unknown as BlogPost;
});
