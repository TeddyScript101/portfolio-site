import Header from '@/components/Header';
import Footer from '@/components/Footer';
import BlogListClient from '@/components/BlogListClient';
import { getPublishedPosts } from '@/lib/queries';

export const revalidate = 3600;

export const metadata = {
    title: 'Blog | Teddy Yee',
    description: 'Technical articles and thoughts on software development by Teddy Yee.',
};

export default async function BlogPage() {
    const posts = await getPublishedPosts();

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#081B29] via-[#0D2D4A] to-[#134074] flex flex-col">
            <Header />
            <main className="flex-1 container mx-auto px-4 sm:px-6 lg:px-8 pt-24 sm:pt-32 pb-20 max-w-4xl">
                <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                    Blog
                </h1>
                <p className="text-gray-400 mb-10 text-lg">
                    Technical articles on software development, architecture, and things I find interesting.
                </p>

                {posts.length === 0 ? (
                    <div className="text-center py-20">
                        <p className="text-gray-500 text-xl">No posts yet. Stay tuned.</p>
                    </div>
                ) : (
                    <BlogListClient initialPosts={posts} />
                )}
            </main>
            <Footer />
        </div>
    );
}
