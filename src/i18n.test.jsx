import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, it, expect } from 'vitest';
import {
    DEFAULT_LANGUAGE,
    LANGUAGES,
    TRANSLATIONS,
    I18nProvider,
    translate,
    useI18n,
} from './i18n';
import App from './components/App';

function TestConsumer() {
    const { language, setLanguage, t } = useI18n();
    return (
        <div>
            <span data-testid="lang">{language}</span>
            <span data-testid="title">{t('app.title')}</span>
            <span data-testid="subtitle">{t('app.subtitle', { count: 142 })}</span>
            <button onClick={() => setLanguage('en')}>EN</button>
            <button onClick={() => setLanguage('hu')}>HU</button>
            <button onClick={() => setLanguage('zh')}>ZH</button>
        </div>
    );
}

function createMemoryStorage() {
    let store = new Map();
    return {
        getItem: key => (store.has(key) ? store.get(key) : null),
        setItem: (key, value) => {
            store.set(key, String(value));
        },
        removeItem: key => {
            store.delete(key);
        },
        clear: () => {
            store = new Map();
        },
    };
}

let memoryStorage;

beforeEach(() => {
    memoryStorage = createMemoryStorage();
    Object.defineProperty(window, 'localStorage', {
        value: memoryStorage,
        configurable: true,
        writable: true,
    });
    window.history.replaceState(null, '', '/ChiliClassifier/');
    document.documentElement.lang = 'en';
    document.title = 'Deep Chili Classifier';
});

afterEach(cleanup);

describe('i18n', () => {
    it('keeps English as the default language and lists all 6 supported languages', () => {
        expect(DEFAULT_LANGUAGE).toBe('en');
        expect(LANGUAGES.map(l => l.code)).toEqual(['en', 'hu', 'es', 'fr', 'de', 'zh']);
    });

    it('defines every English translation key in all supported languages', () => {
        const enKeys = Object.keys(TRANSLATIONS.en).sort();
        for (const { code } of LANGUAGES) {
            const keys = Object.keys(TRANSLATIONS[code]).sort();
            expect(keys, `missing or extra keys in "${code}"`).toEqual(enKeys);
        }
    });

    it('interpolates variables and falls back to English for unknown language', () => {
        expect(translate('hu', 'app.subtitle', { count: 142 })).toBe(
            'Vizuális azonosítás 142 paprikafajtához'
        );
        expect(translate('xx', 'app.title')).toBe('Chili Pepper Classifier');
        expect(translate('en', 'missing.key')).toBe('missing.key');
    });

    it('updates context, document lang/title, and localStorage when switching language', () => {
        const { getByTestId, getByText } = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );

        expect(getByTestId('lang').textContent).toBe('en');
        expect(getByTestId('title').textContent).toBe('Chili Pepper Classifier');
        expect(document.documentElement.lang).toBe('en');

        fireEvent.click(getByText('HU'));
        expect(getByTestId('lang').textContent).toBe('hu');
        expect(getByTestId('title').textContent).toBe('Chilipaprika-felismerő');
        expect(document.documentElement.lang).toBe('hu');
        expect(document.title).toBe('Chilipaprika-felismerő');
        expect(window.localStorage.getItem('chili-classifier-language')).toBe('hu');

        fireEvent.click(getByText('ZH'));
        expect(getByTestId('lang').textContent).toBe('zh');
        expect(getByTestId('title').textContent).toBe('辣椒品种识别器');
        expect(document.documentElement.lang).toBe('zh');
    });

    it('restores saved language from localStorage', () => {
        window.localStorage.setItem('chili-classifier-language', 'fr');
        const { getByTestId } = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );
        expect(getByTestId('lang').textContent).toBe('fr');
        expect(getByTestId('title').textContent).toBe('Classificateur de Piments');
    });

    it('switches languages in the App header selector', () => {
        const { getByLabelText, getByRole, getByText } = render(
            <I18nProvider>
                <App />
            </I18nProvider>
        );

        expect(getByText('Chili Pepper Classifier')).toBeTruthy();

        fireEvent.mouseDown(getByLabelText('Language'));
        fireEvent.click(getByRole('option', { name: 'Español' }));

        expect(getByText('Clasificador de Chiles')).toBeTruthy();
        expect(getByText('Cargar modelo (48 MB)')).toBeTruthy();

        fireEvent.mouseDown(getByLabelText('Idioma'));
        fireEvent.click(getByRole('option', { name: 'Deutsch' }));

        expect(getByText('Chili-Klassifizierer')).toBeTruthy();
        expect(getByText('Modell laden (48 MB)')).toBeTruthy();
    });

    it('reads language from ?lang= deeplink and overrides localStorage', () => {
        window.localStorage.setItem('chili-classifier-language', 'fr');
        window.history.replaceState(null, '', '/ChiliClassifier/?lang=hu');

        const { getByTestId } = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );
        expect(getByTestId('lang').textContent).toBe('hu');
        expect(getByTestId('title').textContent).toBe('Chilipaprika-felismerő');
    });

    it('supports explicit ?lang=en override and case-insensitive codes', () => {
        window.localStorage.setItem('chili-classifier-language', 'de');
        window.history.replaceState(null, '', '/ChiliClassifier/?lang=en');

        const first = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );
        expect(first.getByTestId('lang').textContent).toBe('en');
        first.unmount();

        window.history.replaceState(null, '', '/ChiliClassifier/?lang=ES');
        const second = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );
        expect(second.getByTestId('lang').textContent).toBe('es');
    });

    it('ignores unsupported ?lang= values and falls back to saved language', () => {
        window.localStorage.setItem('chili-classifier-language', 'fr');
        window.history.replaceState(null, '', '/ChiliClassifier/?lang=xx');

        const { getByTestId } = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );
        expect(getByTestId('lang').textContent).toBe('fr');
    });

    it('updates the URL query parameter when switching languages while preserving other params and hash', () => {
        window.history.replaceState(null, '', '/ChiliClassifier/?ref=share#faq');

        const { getByText } = render(
            <I18nProvider>
                <TestConsumer />
            </I18nProvider>
        );

        fireEvent.click(getByText('ZH'));
        expect(window.location.search).toBe('?ref=share&lang=zh');
        expect(window.location.hash).toBe('#faq');

        fireEvent.click(getByText('EN'));
        expect(window.location.search).toBe('?ref=share');
        expect(window.location.hash).toBe('#faq');
    });
});
