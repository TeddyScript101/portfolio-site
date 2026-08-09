export const ANALYTICS_OPTOUT_KEY = 'analytics_optout';

export function isAnalyticsOptedOut(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(ANALYTICS_OPTOUT_KEY) === '1';
}
