import { isAnalyticsOptedOut } from '@/lib/analyticsOptOut';

export type EventType = 'project_click' | 'blog_click' | 'social_click' | 'pageview';

export function trackEvent(type: EventType, slug: string, label?: string) {
    if (typeof window === 'undefined') return;
    if (isAnalyticsOptedOut()) return;

    const payload = JSON.stringify({ type, slug, label });

    if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/events', new Blob([payload], { type: 'application/json' }));
    } else {
        fetch('/api/events', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload,
            keepalive: true,
        }).catch(() => {});
    }
}
