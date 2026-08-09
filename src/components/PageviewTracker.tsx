'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/lib/trackEvent';

export function PageviewTracker() {
    const pathname = usePathname();

    useEffect(() => {
        if (pathname.startsWith('/admin')) return;
        trackEvent('pageview', pathname);
    }, [pathname]);

    return null;
}
