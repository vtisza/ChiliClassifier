import React from 'react';
import classes from './classes';
import Scorecard from './Scorecard';
import { getBreedImg, getBreed } from './utils';

const getTopK = (acts, k) => {
    const values = Array.from(acts);
    const maxAct = Math.max(...values);
    const exps = values.map(y => Math.exp(y - maxAct));
    const denominator = exps.reduce((a, b) => a + b, 0);

    return values
        .map((act, i) => ({ act, i, prob: denominator > 0 ? exps[i] / denominator : 0 }))
        .sort((a, b) => b.act - a.act)
        .slice(0, k)
        .map(({ act, i, prob }) => ({
            breed: classes[i],
            act,
            prob,
        }));
};

export default function Predictions({ output }) {
    if (!output) return null;
    const items = getTopK(output, 5).map(({ breed, prob }) => ({
        name: getBreed(breed),
        percentage: (prob * 100).toFixed(2),
        avatar: getBreedImg(breed),
    }));
    return <Scorecard items={items} />;
}
