'use client';

import { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/next';
import { ANALYTICS_OPTOUT_KEY, isAnalyticsOptedOut } from '@/lib/analyticsOptOut';

export function TrackingOptOut() {
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        if (params.get('notrack') === '1') {
            localStorage.setItem(ANALYTICS_OPTOUT_KEY, '1');
        }
    }, []);

    return <Analytics beforeSend={(event) => (isAnalyticsOptedOut() ? null : event)} />;
}
