import React, { useCallback } from 'react';
import DropzoneIcon from './DropzoneIcon';
import { useDropzone } from 'react-dropzone';
import Card from '@mui/material/Card';
import Box from '@mui/material/Box';
import { useI18n } from '../i18n';

export default function DropImageCard({ setFile, canvasRef, fileLoaded, onError, disabled = false }) {
    const { t } = useI18n();
    const onDrop = useCallback(acceptedFiles => {
        if (acceptedFiles.length > 1) {
            onError?.('drop.errorMultiple');
            return console.log('can only handle one file at a time');
        }
        if (acceptedFiles.length === 0) return;
        const file = acceptedFiles[0];
        if (!file.type.startsWith('image')) {
            onError?.('drop.errorInvalid');
            return console.log('file must be an image');
        }
        onError?.(null);
        setFile(file);
    }, [setFile, onError]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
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
                bgcolor: isDragActive
                    ? 'rgba(46, 111, 64, 0.08)'
                    : fileLoaded
                        ? '#1B1412'
                        : '#FFFDFB',
                border: '2px dashed',
                borderColor: isDragActive
                    ? 'secondary.main'
                    : fileLoaded
                        ? 'divider'
                        : 'rgba(198, 40, 40, 0.28)',
                boxShadow: fileLoaded
                    ? '0 10px 28px rgba(35, 24, 21, 0.12)'
                    : '0 4px 16px rgba(35, 24, 21, 0.04)',
                transition: 'border-color 180ms ease, background-color 180ms ease, transform 180ms ease',
                '&:hover': disabled
                    ? {}
                    : {
                        borderColor: isDragActive ? 'secondary.main' : 'primary.main',
                        bgcolor: isDragActive
                            ? 'rgba(46, 111, 64, 0.08)'
                            : fileLoaded
                                ? '#1B1412'
                                : 'rgba(198, 40, 40, 0.03)',
                    },
                '&:focus-visible': {
                    outline: '3px solid',
                    outlineColor: 'primary.light',
                    outlineOffset: 2,
                },
            }}
        >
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
