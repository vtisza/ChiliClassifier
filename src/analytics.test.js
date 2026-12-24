import { beforeEach, describe, it, expect } from 'vitest';
import {
    CONSENT_STORAGE_KEY,
    GA_MEASUREMENT_ID,
    _resetAnalyticsForTests,
    getStoredConsent,
    initAnalytics,
    trackEvent,
    updateConsent,
} from './analytics';

function createMemoryStorage() {
    const store = new Map();
    return {
        getItem: key => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => store.set(key, String(value)),
        removeItem: key => store.delete(key),
        clear: () => store.clear(),
    };
}

beforeEach(() => {
    Object.defineProperty(window, 'localStorage', {
        value: createMemoryStorage(),
        configurable: true,
        writable: true,
    });
    window.dataLayer = [];
    delete window.gtag;
    document.getElementById('ga4-gtag-script')?.remove();
    _resetAnalyticsForTests();
});

describe('analytics', () => {
    it('uses the configured GA4 measurement ID', () => {
        expect(GA_MEASUREMENT_ID).toBe('G-P97GPP197G');
    });

    it('defaults consent to denied and does not load gtag.js before opt-in', () => {
        expect(getStoredConsent()).toBeNull();
        initAnalytics();

        expect(document.getElementById('ga4-gtag-script')).toBeNull();
        const consentCall = window.dataLayer.find(entry => entry[0] === 'consent' && entry[1] === 'default');
        expect(consentCall).toBeTruthy();
        expect(consentCall[2].analytics_storage).toBe('denied');
        expect(consentCall[2].ad_storage).toBe('denied');
    });

    it('does not dispatch events before consent is granted', () => {
        initAnalytics();
        trackEvent('model_load_start');

        const eventCall = window.dataLayer.find(entry => entry[0] === 'event' && entry[1] === 'model_load_start');
        expect(eventCall).toBeUndefined();
    });

    it('loads gtag.js and records events once consent is granted', () => {
        initAnalytics();
        updateConsent('granted');

        expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('granted');
        const script = document.getElementById('ga4-gtag-script');
        expect(script).toBeTruthy();
        expect(script.src).toContain(`id=${GA_MEASUREMENT_ID}`);

        trackEvent('model_load_complete', { duration_ms: 420 });
        const eventCall = window.dataLayer.find(
            entry => entry[0] === 'event' && entry[1] === 'model_load_complete'
        );
        expect(eventCall).toBeTruthy();
        expect(eventCall[2]).toEqual({ duration_ms: 420 });
    });

    it('persists denial without loading gtag.js or sending events', () => {
        initAnalytics();
        updateConsent('denied');

        expect(window.localStorage.getItem(CONSENT_STORAGE_KEY)).toBe('denied');
        expect(document.getElementById('ga4-gtag-script')).toBeNull();

        trackEvent('image_selected', { source: 'sample' });
        const eventCall = window.dataLayer.find(
            entry => entry[0] === 'event' && entry[1] === 'image_selected'
        );
        expect(eventCall).toBeUndefined();
    });

    it('immediately loads gtag.js on init if consent was previously granted', () => {
        window.localStorage.setItem(CONSENT_STORAGE_KEY, 'granted');
        initAnalytics();

        expect(document.getElementById('ga4-gtag-script')).toBeTruthy();
        const consentCall = window.dataLayer.find(entry => entry[0] === 'consent' && entry[1] === 'default');
        expect(consentCall[2].analytics_storage).toBe('granted');
    });
});
