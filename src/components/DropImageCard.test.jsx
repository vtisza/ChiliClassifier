import React from 'react';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { afterEach, describe, it, expect, vi } from 'vitest';
import DropImageCard from './DropImageCard';
import DropzoneIcon from './DropzoneIcon';
import { InfoSnackbar, LoadingSnackbar } from './Snackbars';

afterEach(cleanup);

describe('DropzoneIcon', () => {
    it('renders nothing when fileLoaded is true', () => {
        const { container } = render(<DropzoneIcon fileLoaded={true} isDragActive={false} />);
        expect(container.firstChild).toBeNull();
    });

    it('renders CheckCircleIcon when drag is active', () => {
        const { getByTestId } = render(<DropzoneIcon fileLoaded={false} isDragActive={true} />);
        expect(getByTestId('CheckCircleIcon')).toBeTruthy();
    });

    it('renders InsertPhotoIcon by default', () => {
        const { getByTestId } = render(<DropzoneIcon fileLoaded={false} isDragActive={false} />);
        expect(getByTestId('InsertPhotoIcon')).toBeTruthy();
    });
});

describe('DropImageCard', () => {
    it('sets accept="image/*" and multiple={false} on the file input', () => {
        const { getByLabelText } = render(
            <DropImageCard setFile={vi.fn()} canvasRef={{ current: null }} fileLoaded={false} />
        );

        const input = getByLabelText('file upload');
        expect(input.getAttribute('accept')).toBe('image/*');
        expect(input.hasAttribute('multiple')).toBe(false);
    });

    it('accepts a single image file and calls setFile', async () => {
        const setFile = vi.fn();
        const canvasRef = { current: null };
        const { getByLabelText } = render(
            <DropImageCard setFile={setFile} canvasRef={canvasRef} fileLoaded={false} />
        );

        const input = getByLabelText('file upload');
        const file = new File(['dummy'], 'chili.jpg', { type: 'image/jpeg' });
        fireEvent.change(input, { target: { files: [file] } });

        await waitFor(() => {
            expect(setFile).toHaveBeenCalledWith(file);
        });
    });

    it('ignores non-image files', async () => {
        const setFile = vi.fn();
        const onError = vi.fn();
        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { getByLabelText } = render(
            <DropImageCard setFile={setFile} onError={onError} canvasRef={{ current: null }} fileLoaded={false} />
        );

        const input = getByLabelText('file upload');
        const file = new File(['text'], 'notes.txt', { type: 'text/plain' });
        fireEvent.change(input, { target: { files: [file] } });

        await waitFor(() => {
            expect(logSpy).toHaveBeenCalledWith('file must be an image');
        });
        expect(onError).toHaveBeenCalledWith('drop.errorInvalid');
        expect(setFile).not.toHaveBeenCalled();
        logSpy.mockRestore();
    });

    it('ignores multiple files dropped at once', async () => {
        const setFile = vi.fn();
        const onError = vi.fn();
        const logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
        const { getByLabelText } = render(
            <DropImageCard setFile={setFile} onError={onError} canvasRef={{ current: null }} fileLoaded={false} />
        );

        const input = getByLabelText('file upload');
        const f1 = new File(['a'], 'a.jpg', { type: 'image/jpeg' });
        const f2 = new File(['b'], 'b.jpg', { type: 'image/jpeg' });
        fireEvent.change(input, { target: { files: [f1, f2] } });

        await waitFor(() => {
            expect(logSpy).toHaveBeenCalledWith('can only handle one file at a time');
        });
        expect(onError).toHaveBeenCalledWith('drop.errorMultiple');
        expect(setFile).not.toHaveBeenCalled();
        logSpy.mockRestore();
    });
});

describe('Snackbars', () => {
    it('renders InfoSnackbar message', () => {
        const { getByText, getByTestId } = render(<InfoSnackbar message="Add or take a picture..." />);
        expect(getByText('Add or take a picture...')).toBeTruthy();
        expect(getByTestId('InfoIcon')).toBeTruthy();
    });

    it('renders LoadingSnackbar message with progress indicator', () => {
        const { getByText, getByRole } = render(<LoadingSnackbar message="Loading model..." />);
        expect(getByText('Loading model...')).toBeTruthy();
        expect(getByRole('progressbar')).toBeTruthy();
    });
});
