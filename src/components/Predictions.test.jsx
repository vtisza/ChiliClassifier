import React from 'react';
import { render, cleanup } from '@testing-library/react';
import { afterEach, describe, it, expect } from 'vitest';
import Predictions from './Predictions';
import Scorecard from './Scorecard';
import classes from './classes';

afterEach(cleanup);

describe('Predictions', () => {
    it('renders nothing when output is null or undefined', () => {
        const { container: c1 } = render(<Predictions output={null} />);
        const { container: c2 } = render(<Predictions output={undefined} />);
        expect(c1.firstChild).toBeNull();
        expect(c2.firstChild).toBeNull();
    });

    it('renders top 5 predictions sorted by softmax probability', () => {
        const logits = new Float32Array(classes.length).fill(-10);
        const reaperIdx = classes.indexOf('Carolina_Reaper');
        const ghostIdx = classes.indexOf('Ghost_Pepper');
        const habaneroIdx = classes.indexOf('Habanero_Pepper');
        const jalapenoIdx = classes.indexOf('Jalapeño_Pepper');
        const serranoIdx = classes.indexOf('Serrano_Pepper');
        const cayenneIdx = classes.indexOf('Cayenne_Pepper');

        logits[reaperIdx] = 5;
        logits[ghostIdx] = 4;
        logits[habaneroIdx] = 3;
        logits[jalapenoIdx] = 2;
        logits[serranoIdx] = 1;
        logits[cayenneIdx] = 0; // 6th highest, should not appear

        const { getAllByRole, queryByText } = render(<Predictions output={logits} />);
        const items = getAllByRole('listitem');
        expect(items).toHaveLength(5);

        expect(items[0].textContent).toContain('Carolina Reaper');
        expect(items[1].textContent).toContain('Ghost Pepper');
        expect(items[2].textContent).toContain('Habanero Pepper');
        expect(items[3].textContent).toContain('Jalapeño Pepper');
        expect(items[4].textContent).toContain('Serrano Pepper');
        expect(queryByText('Cayenne Pepper')).toBeNull();
    });
});

describe('Scorecard', () => {
    it('renders each item with avatar, name, and percentage', () => {
        const items = [
            { name: 'Ghost Pepper', percentage: '85.12', avatar: '/images/Ghost_Pepper.jpg' },
            { name: 'Habanero Pepper', percentage: '10.00', avatar: '/images/Habanero_Pepper.jpg' },
        ];

        const { getByText, getByAltText } = render(<Scorecard items={items} />);

        expect(getByText('Ghost Pepper')).toBeTruthy();
        expect(getByText('85.12%')).toBeTruthy();
        expect(getByAltText('image of Ghost Pepper').getAttribute('src')).toBe('/images/Ghost_Pepper.jpg');

        expect(getByText('Habanero Pepper')).toBeTruthy();
        expect(getByText('10.00%')).toBeTruthy();
    });

    it('displays a low-confidence advisory when top match is below 35%', () => {
        const items = [
            { name: 'Ghost Pepper', percentage: '22.50', avatar: '/images/Ghost_Pepper.jpg' },
            { name: 'Habanero Pepper', percentage: '18.10', avatar: '/images/Habanero_Pepper.jpg' },
        ];

        const { getByText } = render(<Scorecard items={items} />);
        expect(getByText(/Low confidence match/)).toBeTruthy();
    });
});
