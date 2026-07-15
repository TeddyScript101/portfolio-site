import type { MetadataRoute } from 'next';
import { getPublishedPosts } from '@/lib/queries';

const BASE_URL = 'https://teddyyee-portfolio.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const posts = await getPublishedPosts();

    const postEntries: MetadataRoute.Sitemap = posts.map((post) => ({
        url: `${BASE_URL}/blog/${post.slug}`,
        lastModified: post.date,
        changeFrequency: 'monthly',
    }));

    return [
        { url: BASE_URL, changeFrequency: 'weekly', priority: 1 },
        { url: `${BASE_URL}/blog`, changeFrequency: 'weekly', priority: 0.8 },
        ...postEntries,
    ];
}
