import fs from 'node:fs';
import path from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { mockRun, mockCreate, mockLoadImage, MockTensor } = vi.hoisted(() => {
    const mockRun = vi.fn();
    const mockCreate = vi.fn();
    const mockLoadImage = vi.fn();
    class MockTensor {
        constructor(type, data, dims) {
            this.type = type;
            this.data = data;
            this.dims = dims;
        }
    }
    return { mockRun, mockCreate, mockLoadImage, MockTensor };
});

vi.mock('onnxruntime-web', () => ({
    env: { wasm: { wasmPaths: '' } },
    InferenceSession: { create: mockCreate },
    Tensor: MockTensor,
}));

vi.mock('blueimp-load-image', () => ({
    default: mockLoadImage,
}));

vi.mock('../chili-resnet18.onnx', () => ({
    default: '/mock/chili-resnet18.onnx',
}));

import classes from './classes';
import { getBreed, getBreedImg, loadModel, runModel, fetchImage } from './utils';

describe('classes', () => {
    it('contains 142 unique chili variety names', () => {
        expect(classes).toHaveLength(142);
        expect(new Set(classes).size).toBe(142);
    });

    it('has a matching thumbnail image in public/images for every class', () => {
        const imagesDir = path.resolve(process.cwd(), 'public/images');
        const missing = classes.filter(
            name => !fs.existsSync(path.join(imagesDir, `${name}.jpg`))
        );
        expect(missing).toEqual([]);
    });
});

describe('getBreed', () => {
    it('formats underscore-separated class names into title-cased display names', () => {
        expect(getBreed('7_Pot_Barrackpore')).toBe('7 Pot Barrackpore');
        expect(getBreed('Carolina_Reaper')).toBe('Carolina Reaper');
        expect(getBreed('Calico_pepper')).toBe('Calico Pepper');
        expect(getBreed('Pepperoncini')).toBe('Pepperoncini');
    });
});

describe('getBreedImg', () => {
    it('returns the expected image URL under BASE_URL', () => {
        const url = getBreedImg('Ghost_Pepper');
        expect(url).toBe(`${import.meta.env.BASE_URL}images/Ghost_Pepper.jpg`);
    });
});

describe('loadModel', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockRun.mockResolvedValue({ output: { data: new Float32Array(142) } });
        mockCreate.mockResolvedValue({
            inputNames: ['input'],
            outputNames: ['output'],
            run: mockRun,
        });
    });

    it('creates an ONNX wasm session and runs a [1, 3, 224, 224] warmup inference', async () => {
        const session = await loadModel();

        expect(mockCreate).toHaveBeenCalledWith('/mock/chili-resnet18.onnx', {
            executionProviders: ['wasm'],
        });
        expect(mockRun).toHaveBeenCalledTimes(1);
        const feeds = mockRun.mock.calls[0][0];
        expect(feeds.input).toBeInstanceOf(MockTensor);
        expect(feeds.input.type).toBe('float32');
        expect(feeds.input.dims).toEqual([1, 3, 224, 224]);
        expect(feeds.input.data).toHaveLength(3 * 224 * 224);
        expect(session.inputNames).toEqual(['input']);
    });
});

describe('runModel', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('preprocesses RGBA image data with ImageNet normalization and invokes setOutputMap', async () => {
        const expectedOutput = { logits: { data: new Float32Array([1, 2, 3]) } };
        const session = {
            inputNames: ['image'],
            run: vi.fn().mockResolvedValue(expectedOutput),
        };
        const setOutputMap = vi.fn();

        // 1x1 RGBA pixel: R=255, G=0, B=128, A=255
        const input = {
            width: 1,
            height: 1,
            data: new Uint8ClampedArray([255, 0, 128, 255]),
        };

        runModel(session, input, setOutputMap);
        await vi.runAllTimersAsync();

        expect(session.run).toHaveBeenCalledTimes(1);
        const tensor = session.run.mock.calls[0][0].image;
        expect(tensor.dims).toEqual([1, 3, 1, 1]);
        expect(tensor.data[0]).toBeCloseTo((255 / 255 - 0.485) / 0.229, 5);
        expect(tensor.data[1]).toBeCloseTo((0 / 255 - 0.456) / 0.224, 5);
        expect(tensor.data[2]).toBeCloseTo((128 / 255 - 0.406) / 0.225, 5);
        expect(setOutputMap).toHaveBeenCalledWith(expectedOutput);
    });
});

describe('fetchImage', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('returns early if canvas ref is missing', async () => {
        const setData = vi.fn();
        await fetchImage('test.jpg', null, setData);
        await fetchImage('test.jpg', { current: null }, setData);
        expect(mockLoadImage).not.toHaveBeenCalled();
        expect(setData).not.toHaveBeenCalled();
    });

    it('draws the loaded image onto canvas and calls setData with ImageData', async () => {
        const fakeImg = { width: 224, height: 224 };
        const fakeImageData = { width: 224, height: 224, data: new Uint8ClampedArray(224 * 224 * 4) };
        const drawImage = vi.fn();
        const getImageData = vi.fn().mockReturnValue(fakeImageData);
        const canvas = {
            current: {
                width: 224,
                height: 224,
                getContext: vi.fn().mockReturnValue({ drawImage, getImageData }),
            },
        };
        mockLoadImage.mockImplementation((_url, cb) => cb(fakeImg));
        const setData = vi.fn();

        await fetchImage('chili.jpg', canvas, setData);

        expect(drawImage).toHaveBeenCalledWith(fakeImg, 0, 0);
        expect(getImageData).toHaveBeenCalledWith(0, 0, 224, 224);
        expect(setData).toHaveBeenCalledWith(fakeImageData);
    });

    it('throws an error when image loading fails', async () => {
        const canvas = {
            current: {
                width: 224,
                height: 224,
                getContext: vi.fn(),
            },
        };
        mockLoadImage.mockImplementation((_url, cb) => cb({ type: 'error' }));

        await expect(fetchImage('bad.jpg', canvas, vi.fn())).rejects.toThrow('could not load image');
    });
});
