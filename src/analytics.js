export const GA_MEASUREMENT_ID = 'G-P97GPP197G';
export const CONSENT_STORAGE_KEY = 'chili-classifier-cookie-consent';
const SCRIPT_ID = 'ga4-gtag-script';

let initialized = false;
let scriptLoaded = false;

function getStorage() {
    try {
        return typeof window !== 'undefined' ? window.localStorage : null;
    } catch {
        return null;
    }
}

export function getStoredConsent() {
    const storage = getStorage();
    if (!storage) return null;
    try {
        const value = storage.getItem(CONSENT_STORAGE_KEY);
        if (value === 'granted' || value === 'denied') {
            return value;
        }
        return null;
    } catch {
        return null;
    }
}

export function setStoredConsent(status) {
    if (status !== 'granted' && status !== 'denied') return;
    const storage = getStorage();
    if (!storage) return;
    try {
        storage.setItem(CONSENT_STORAGE_KEY, status);
    } catch {
        // Ignore storage quota or privacy-mode errors
    }
}

function ensureGtagStub() {
    if (typeof window === 'undefined') return null;
    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== 'function') {
        window.gtag = function gtag() {
            window.dataLayer.push(arguments);
        };
    }
    return window.gtag;
}

function loadGtagScript() {
    if (typeof document === 'undefined' || scriptLoaded) return;
    if (document.getElementById(SCRIPT_ID)) {
        scriptLoaded = true;
        return;
    }
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script);
    scriptLoaded = true;
}

function clearGaCookies() {
    if (typeof document === 'undefined' || typeof window === 'undefined') return;
    const cookies = document.cookie ? document.cookie.split(';') : [];
    const hostname = window.location.hostname;
    const domains = ['', hostname, `.${hostname}`];

    for (const cookie of cookies) {
        const name = cookie.split('=')[0].trim();
        if (name === '_ga' || name.startsWith('_ga_') || name === '_gid') {
            for (const domain of domains) {
                const domainAttr = domain ? `; domain=${domain}` : '';
                document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domainAttr}`;
            }
        }
    }
}

function configureGa() {
    const gtag = ensureGtagStub();
    if (!gtag) return;
    loadGtagScript();
    gtag('js', new Date());
    gtag('config', GA_MEASUREMENT_ID, {
        anonymize_ip: true,
    });
}

export function initAnalytics() {
    if (typeof window === 'undefined') return;
    const gtag = ensureGtagStub();
    if (!gtag) return;

    const stored = getStoredConsent();

    if (!initialized) {
        gtag('consent', 'default', {
            ad_storage: 'denied',
            ad_user_data: 'denied',
            ad_personalization: 'denied',
            analytics_storage: stored === 'granted' ? 'granted' : 'denied',
            wait_for_update: 500,
        });
        initialized = true;
    }

    if (stored === 'granted') {
        configureGa();
    }
}

export function updateConsent(status) {
    if (status !== 'granted' && status !== 'denied') return;
    setStoredConsent(status);

    if (typeof window === 'undefined') return;
    const gtag = ensureGtagStub();
    if (!gtag) return;

    gtag('consent', 'update', {
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied',
        analytics_storage: status,
    });

    if (status === 'granted') {
        configureGa();
        gtag('event', 'consent_granted', { consent_type: 'analytics' });
    } else {
        clearGaCookies();
    }
}

export function trackEvent(eventName, params = {}) {
    if (typeof window === 'undefined') return;
    if (getStoredConsent() !== 'granted') return;
    if (typeof window.gtag !== 'function') return;

    window.gtag('event', eventName, params);
}

/**
 * Reset internal module state (intended for unit tests only).
 */
export function _resetAnalyticsForTests() {
    initialized = false;
    scriptLoaded = false;
}
