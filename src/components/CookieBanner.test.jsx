import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { I18nProvider } from '../i18n';
import CookieBanner from './CookieBanner';
import PrivacyPolicyDialog from './PrivacyPolicyDialog';

afterEach(cleanup);

describe('CookieBanner', () => {
    it('renders nothing when closed', () => {
        const { queryByRole } = render(
            <I18nProvider>
                <CookieBanner open={false} onAccept={() => {}} onDecline={() => {}} />
            </I18nProvider>
        );
        expect(queryByRole('region', { name: 'Cookie preferences' })).toBeNull();
    });

    it('calls onAccept, onDecline, and onOpenPrivacy when buttons are clicked', () => {
        const onAccept = vi.fn();
        const onDecline = vi.fn();
        const onOpenPrivacy = vi.fn();

        const { getByRole } = render(
            <I18nProvider>
                <CookieBanner open onAccept={onAccept} onDecline={onDecline} onOpenPrivacy={onOpenPrivacy} />
            </I18nProvider>
        );

        expect(getByRole('region', { name: 'Cookie preferences' })).toBeTruthy();

        fireEvent.click(getByRole('button', { name: 'Accept analytics' }));
        expect(onAccept).toHaveBeenCalledTimes(1);

        fireEvent.click(getByRole('button', { name: 'Decline' }));
        expect(onDecline).toHaveBeenCalledTimes(1);

        fireEvent.click(getByRole('button', { name: 'Privacy policy' }));
        expect(onOpenPrivacy).toHaveBeenCalledTimes(1);
    });
});

describe('PrivacyPolicyDialog', () => {
    it('renders without exposing the measurement ID and calls onClose', () => {
        const onClose = vi.fn();
        const { getByRole, queryByText, getAllByRole } = render(
            <I18nProvider>
                <PrivacyPolicyDialog open onClose={onClose} />
            </I18nProvider>
        );

        expect(getByRole('dialog', { name: 'Privacy Policy' })).toBeTruthy();
        expect(queryByText(/G-P97GPP197G/)).toBeNull();

        fireEvent.click(getAllByRole('button', { name: 'Close' })[0]);
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
