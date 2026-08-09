import { notFound } from 'next/navigation';
import {
    getProjectClickStats,
    getBlogClickStats,
    getSocialClickStats,
    getTotalPageviews,
    getPageviewStats,
    getRecentEvents,
    type EventStat,
    type EventLogEntry,
    type DateRange,
} from '@/lib/queries';

function toDateInputValue(date: Date): string {
    return date.toISOString().slice(0, 10);
}

export const metadata = { robots: { index: false, follow: false } };

function EventLogTable({ rows }: { rows: EventLogEntry[] }) {
    if (rows.length === 0) {
        return <p className="text-gray-500 text-sm">No activity recorded yet.</p>;
    }

    return (
        <table className="w-full text-sm">
            <tbody>
                {rows.map((row, i) => (
                    <tr key={i} className="border-b border-blue-400/10">
                        <td className="py-2 pr-4 text-gray-500 whitespace-nowrap">
                            {new Date(row.timestamp).toLocaleString('en-US', {
                                dateStyle: 'medium',
                                timeStyle: 'short',
                                timeZone: 'Australia/Melbourne',
                            })}
                        </td>
                        <td className="py-2 pr-4 text-blue-400">{row.type}</td>
                        <td className="py-2 text-white">
                            {row.slug}
                            {row.label && <span className="text-gray-500"> — {row.label}</span>}
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function StatsTable({ rows }: { rows: EventStat[] }) {
    if (rows.length === 0) {
        return <p className="text-gray-500 text-sm">No clicks recorded yet.</p>;
    }

    return (
        <table className="w-full text-sm">
            <tbody>
                {rows.map((row, i) => (
                    <tr key={`${row.slug}-${row.label ?? ''}-${i}`} className="border-b border-blue-400/10">
                        <td className="py-2 pr-4 text-white">
                            {row.slug}
                            {row.label && <span className="text-gray-500"> — {row.label}</span>}
                        </td>
                        <td className="py-2 text-right text-blue-400 font-medium">{row.count}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default async function AdminStatsPage({
    searchParams,
}: {
    searchParams: Promise<{ secret?: string; from?: string; to?: string }>;
}) {
    const { secret, from, to } = await searchParams;

    if (!secret || secret !== process.env.ADMIN_STATS_SECRET) {
        notFound();
    }

    const range: DateRange = {
        from: from ? new Date(`${from}T00:00:00.000Z`) : undefined,
        to: to ? new Date(`${to}T23:59:59.999Z`) : undefined,
    };

    const [totalPageviews, pageviewStats, projectStats, blogStats, socialStats, recentEvents] = await Promise.all([
        getTotalPageviews(range),
        getPageviewStats(range),
        getProjectClickStats(range),
        getBlogClickStats(range),
        getSocialClickStats(range),
        getRecentEvents(100, range),
    ]);

    const now = new Date();
    const monthStart = toDateInputValue(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
    const monthEnd = toDateInputValue(now);

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#081B29] via-[#0D2D4A] to-[#134074] px-4 sm:px-6 lg:px-8 py-16">
            <div className="container mx-auto max-w-2xl">
                <h1 className="text-3xl font-bold text-white mb-6">Site Stats</h1>

                <form method="GET" className="flex flex-wrap items-end gap-3 mb-2">
                    <input type="hidden" name="secret" value={secret} />
                    <div>
                        <label htmlFor="from" className="block text-xs text-gray-500 mb-1">From</label>
                        <input
                            id="from"
                            type="date"
                            name="from"
                            defaultValue={from ?? ''}
                            className="bg-blue-900/20 border border-blue-400/20 rounded-lg px-3 py-1.5 text-white text-sm"
                        />
                    </div>
                    <div>
                        <label htmlFor="to" className="block text-xs text-gray-500 mb-1">To</label>
                        <input
                            id="to"
                            type="date"
                            name="to"
                            defaultValue={to ?? ''}
                            className="bg-blue-900/20 border border-blue-400/20 rounded-lg px-3 py-1.5 text-white text-sm"
                        />
                    </div>
                    <button
                        type="submit"
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
                    >
                        Apply
                    </button>
                    <a
                        href={`?secret=${encodeURIComponent(secret)}&from=${monthStart}&to=${monthEnd}`}
                        className="bg-blue-900/50 hover:bg-blue-900/80 border border-blue-400/40 text-blue-300 px-4 py-1.5 rounded-lg text-sm font-medium transition-colors"
                    >
                        This Month
                    </a>
                    <a
                        href={`?secret=${encodeURIComponent(secret)}`}
                        className="text-gray-400 hover:text-gray-200 text-sm px-2 py-1.5 transition-colors"
                    >
                        All
                    </a>
                </form>
                <p className="text-xs text-gray-600 mb-10">
                    {from || to ? `Showing ${from || 'start'} – ${to || 'now'}` : 'Showing all time'}
                </p>

                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-white mb-1">Total Pageviews</h2>
                    <p className="text-4xl font-bold text-blue-400 mb-4">{totalPageviews}</p>
                    <StatsTable rows={pageviewStats} />
                </section>

                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-white mb-4">Project Clicks</h2>
                    <StatsTable rows={projectStats} />
                </section>

                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-white mb-4">Blog Clicks</h2>
                    <StatsTable rows={blogStats} />
                </section>

                <section className="mb-12">
                    <h2 className="text-xl font-semibold text-white mb-4">Social Clicks</h2>
                    <StatsTable rows={socialStats} />
                </section>

                <section>
                    <h2 className="text-xl font-semibold text-white mb-4">Recent Activity</h2>
                    <EventLogTable rows={recentEvents} />
                </section>
            </div>
        </div>
    );
}
