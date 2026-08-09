import { isAnalyticsOptedOut } from '@/lib/analyticsOptOut';

export type EventType = 'project_click' | 'blog_click' | 'social_click' | 'pageview';

const FORCE_LOCAL_KEY = 'analytics_force_local';

function isLocalhost(): boolean {
    const host = window.location.hostname;
    return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

export function trackEvent(type: EventType, slug: string, label?: string) {
    if (typeof window === 'undefined') return;
    if (isAnalyticsOptedOut()) return;
    // Local dev shares the same MongoDB as production, so localhost traffic
    // is skipped by default. Force it on with ?forcetrack=1 when you
    // actually need to test the tracking pipeline end to end.
    if (isLocalhost() && localStorage.getItem(FORCE_LOCAL_KEY) !== '1') return;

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
