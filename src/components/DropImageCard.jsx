import React, { useCallback } from 'react';
import DropzoneIcon from './DropzoneIcon';
import { CornerCropMarks } from './ChiliArt';
import { useDropzone } from 'react-dropzone';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import { useI18n } from '../i18n';

export default function DropImageCard({ setFile, canvasRef, fileLoaded, onError, disabled = false }) {
    const { t } = useI18n();
    const onDrop = useCallback((acceptedFiles, fileRejections = []) => {
        if (fileRejections.length > 0) {
            const hasTooMany = fileRejections.some(rejection =>
                rejection.errors?.some(err => err.code === 'too-many-files')
            );
            if (hasTooMany) {
                onError?.('drop.errorMultiple');
                return console.log('can only handle one file at a time');
            }
            onError?.('drop.errorInvalid');
            return console.log('file must be an image');
        }
        if (acceptedFiles.length > 1) {
            onError?.('drop.errorMultiple');
            return console.log('can only handle one file at a time');
        }
        if (acceptedFiles.length === 0) return;
        const file = acceptedFiles[0];
        if (!file.type.startsWith('image/')) {
            onError?.('drop.errorInvalid');
            return console.log('file must be an image');
        }
        onError?.(null);
        setFile(file);
    }, [setFile, onError]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': [] },
        multiple: false,
        disabled,
    });

    return (
        <Card
            {...getRootProps()}
            elevation={0}
            sx={{
                width: '100%',
                aspectRatio: '1 / 1',
                maxWidth: 360,
                mx: 'auto',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                overflow: 'hidden',
                cursor: disabled ? 'default' : 'pointer',
                borderRadius: 4,
                bgcolor: isDragActive
                    ? 'rgba(46, 111, 64, 0.08)'
                    : fileLoaded
                        ? '#1B1412'
                        : '#FFFDF8',
                border: fileLoaded ? '6px solid #FFFFFF' : '2px dashed',
                borderColor: isDragActive
                    ? 'secondary.main'
                    : fileLoaded
                        ? '#FFFFFF'
                        : 'rgba(198, 40, 40, 0.28)',
                boxShadow: fileLoaded
                    ? '0 0 0 1px #E6D9CD, 0 14px 32px rgba(36, 24, 20, 0.16)'
                    : 'inset 0 0 0 6px rgba(250, 245, 238, 0.75), 0 8px 24px rgba(36, 24, 20, 0.05)',
                transform: isDragActive ? 'scale(1.015)' : 'scale(1)',
                transition: 'border-color 200ms ease, background-color 200ms ease, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 220ms ease',
                '&:hover': disabled
                    ? {}
                    : {
                        borderColor: isDragActive ? 'secondary.main' : fileLoaded ? '#FFFFFF' : 'primary.main',
                        transform: fileLoaded ? 'scale(1.008)' : 'translateY(-2px)',
                        boxShadow: fileLoaded
                            ? '0 0 0 1px #D8C9BC, 0 18px 36px rgba(36, 24, 20, 0.2)'
                            : 'inset 0 0 0 6px rgba(250, 245, 238, 0.55), 0 12px 28px rgba(198, 40, 40, 0.09)',
                        bgcolor: isDragActive
                            ? 'rgba(46, 111, 64, 0.08)'
                            : fileLoaded
                                ? '#1B1412'
                                : 'rgba(255, 250, 244, 1)',
                    },
                '&:focus-visible': {
                    outline: '3px solid',
                    outlineColor: 'primary.light',
                    outlineOffset: 3,
                },
            }}
        >
            {!fileLoaded && <CornerCropMarks active={isDragActive} />}
            <canvas
                ref={canvasRef}
                width={224}
                height={224}
                style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    zIndex: 0,
                    position: 'absolute',
                    inset: 0,
                    opacity: fileLoaded ? 1 : 0,
                    transition: 'opacity 200ms ease',
                }}
            />
            <input
                aria-label={t('drop.ariaLabel')}
                style={{ zIndex: 2, position: 'absolute' }}
                {...getInputProps()}
            />
            <Box sx={{ position: 'relative', zIndex: 1 }}>
                <DropzoneIcon fileLoaded={fileLoaded} isDragActive={isDragActive} />
            </Box>
        </Card>
    );
}
