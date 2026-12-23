import React from 'react';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest';

const { mockLoadModel, mockFetchImage, mockRunModel } = vi.hoisted(() => ({
    mockLoadModel: vi.fn(),
    mockFetchImage: vi.fn(),
    mockRunModel: vi.fn(),
}));

vi.mock('./utils', async importOriginal => {
    const actual = await importOriginal();
    return {
        ...actual,
        loadModel: mockLoadModel,
        fetchImage: mockFetchImage,
        runModel: mockRunModel,
    };
});

import Classifier from './Classifier';
import classes from './classes';

afterEach(cleanup);

describe('Classifier', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('loads the model on button click and transitions to ready state', async () => {
        let resolveModel;
        mockLoadModel.mockImplementation(
            () => new Promise(res => { resolveModel = res; })
        );

        const { getByText, queryByText } = render(<Classifier />);
        const button = getByText('Load model (48 MB)');
        fireEvent.click(button);

        expect(getByText('Loading model...')).toBeTruthy();
        expect(queryByText('Load model (48 MB)')).toBeNull();
        expect(mockLoadModel).toHaveBeenCalledTimes(1);

        resolveModel({ outputNames: ['output'] });

        await waitFor(() => {
            expect(getByText('Add or take a picture...')).toBeTruthy();
        });
    });

    it('runs inference and renders predictions when an image is dropped after loading', async () => {
        mockLoadModel.mockResolvedValue({ outputNames: ['output'] });
        mockFetchImage.mockImplementation((_file, _canvas, setData) => {
            setData({ width: 224, height: 224, data: new Uint8ClampedArray(224 * 224 * 4) });
        });
        const logits = new Float32Array(classes.length).fill(-5);
        logits[classes.indexOf('Habanero_Pepper')] = 8;
        mockRunModel.mockImplementation((_session, _data, setOutputMap) => {
            setOutputMap({ output: { data: logits } });
        });

        const { getByText, getByLabelText } = render(<Classifier />);
        fireEvent.click(getByText('Load model (48 MB)'));

        await waitFor(() => {
            expect(getByText('Add or take a picture...')).toBeTruthy();
        });

        const input = getByLabelText('file upload');
        const file = new File(['img'], 'habanero.jpg', { type: 'image/jpeg' });
        fireEvent.change(input, { target: { files: [file] } });

        await waitFor(() => {
            expect(getByText('Habanero Pepper')).toBeTruthy();
        });
        expect(mockFetchImage).toHaveBeenCalledTimes(1);
        expect(mockRunModel).toHaveBeenCalledTimes(1);
    });

    it('shows an error banner and retry button when model loading fails', async () => {
        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
        mockLoadModel.mockRejectedValueOnce(new Error('network error'));

        const { getByText } = render(<Classifier />);
        fireEvent.click(getByText('Load model (48 MB)'));

        await waitFor(() => {
            expect(getByText('Could not load the model. Please check your connection and try again.')).toBeTruthy();
        });
        expect(getByText('Retry loading model')).toBeTruthy();
        errorSpy.mockRestore();
    });

    it('loads a sample pepper and supports clearing it', async () => {
        mockFetchImage.mockImplementation((_url, _canvas, setData) => {
            setData({ width: 224, height: 224, data: new Uint8ClampedArray(224 * 224 * 4) });
        });

        const { getByLabelText, getByText, queryByText } = render(<Classifier />);
        fireEvent.click(getByLabelText('Try sample Carolina Reaper'));

        await waitFor(() => {
            expect(getByText('Clear')).toBeTruthy();
        });
        expect(getByText('Photo ready — load the model to identify this chili pepper.')).toBeTruthy();

        fireEvent.click(getByText('Clear'));
        expect(queryByText('Clear')).toBeNull();
    });
});
