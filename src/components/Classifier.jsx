import React, { useRef, useEffect, useState, useCallback } from 'react';
import Predictions from './Predictions';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import Avatar from '@mui/material/Avatar';
import DownloadIcon from '@mui/icons-material/Download';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import MemoryIcon from '@mui/icons-material/Memory';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RefreshIcon from '@mui/icons-material/Refresh';
import { InfoSnackbar, LoadingSnackbar, ErrorSnackbar, SuccessSnackbar } from './Snackbars';
import DropImageCard from './DropImageCard';
import { fetchImage, getBreed, getBreedImg, loadModel, runModel } from './utils';
import classes from './classes';
import { useI18n } from '../i18n';
import { trackEvent } from '../analytics';

const SAMPLE_VARIETIES = [
    { id: 'Carolina_Reaper', rotate: -3 },
    { id: 'Habanero_Pepper', rotate: 2.2 },
    { id: 'Jalapeño_Pepper', rotate: -1.6 },
    { id: 'Bell_Pepper', rotate: 2.8 },
    { id: 'Cayenne_Pepper', rotate: -2.4 },
    { id: 'Scotch_Bonnet_Pepper', rotate: 1.8 },
];

export default function Classifier({ externalSample, onExternalSampleConsumed }) {
    const { t } = useI18n();
    const sessionRef = useRef(null);
    const canvas = useRef(null);
    const manualInputRef = useRef(null);

    const [loaded, setLoaded] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [modelError, setModelError] = useState(null);

    const [file, setFile] = useState(null);
    const [imageError, setImageError] = useState(null);
    const [data, setData] = useState(null);
    const [outputMap, setOutputMap] = useState(null);
    const [inferenceError, setInferenceError] = useState(null);

    const startLoadModel = useCallback(async () => {
        if (isLoading || loaded) {
            return;
        }
        setIsLoading(true);
        setModelError(null);
        const startTime = performance.now();
        trackEvent('model_load_start');
        try {
            sessionRef.current = await loadModel();
            setLoaded(true);
            trackEvent('model_load_complete', {
                duration_ms: Math.round(performance.now() - startTime),
            });
        } catch (err) {
            console.error('Failed to load model:', err);
            setModelError('error.modelLoad');
            trackEvent('model_load_error', {
                error_message: err?.message || 'unknown',
            });
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, loaded]);

    const handleSelectFile = useCallback((nextFile, source = 'dropzone') => {
        setImageError(null);
        setInferenceError(null);
        setData(null);
        setOutputMap(null);
        setFile(nextFile);
        trackEvent('image_selected', { source });
    }, []);

    const handleImageError = useCallback(errorKey => {
        setImageError(errorKey);
        if (errorKey) {
            trackEvent('image_error', { error_type: errorKey });
        }
    }, []);

    const handleSelectSample = useCallback((varietyId, source = 'sample') => {
        const imgUrl = getBreedImg(varietyId);
        handleSelectFile(imgUrl, source);
    }, [handleSelectFile]);

    useEffect(() => {
        if (externalSample) {
            handleSelectSample(externalSample, 'explorer');
            onExternalSampleConsumed?.();
        }
    }, [externalSample, handleSelectSample, onExternalSampleConsumed]);

    const handleClear = useCallback(() => {
        setFile(null);
        setData(null);
        setOutputMap(null);
        setImageError(null);
        setInferenceError(null);
        trackEvent('image_cleared');
        if (canvas.current) {
            const ctx = canvas.current.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, canvas.current.width, canvas.current.height);
            }
        }
    }, []);

    // Load pasted image from clipboard
    useEffect(() => {
        const onPaste = event => {
            const items = event.clipboardData?.items;
            if (!items) return;
            for (const item of items) {
                if (item.type.startsWith('image/')) {
                    const blob = item.getAsFile();
                    if (blob) {
                        handleSelectFile(blob, 'paste');
                        break;
                    }
                }
            }
        };
        window.addEventListener('paste', onPaste);
        return () => window.removeEventListener('paste', onPaste);
    }, [handleSelectFile]);

    // Decode & crop image onto canvas
    useEffect(() => {
        if (!file) return;
        let cancelled = false;
        setImageError(null);

        Promise.resolve(fetchImage(file, canvas, nextData => {
            if (!cancelled) {
                setData(nextData);
            }
        })).catch(err => {
            if (!cancelled) {
                console.error('Failed to load image:', err);
                setImageError('error.imageLoad');
                setFile(null);
                trackEvent('image_error', { error_type: 'error.imageLoad' });
            }
        });

        return () => {
            cancelled = true;
        };
    }, [file]);

    // Run ONNX inference once both model and image data are ready
    useEffect(() => {
        if (!loaded || !data || !sessionRef.current) return;
        let cancelled = false;
        setInferenceError(null);
        const startTime = performance.now();

        try {
            runModel(sessionRef.current, data, result => {
                if (!cancelled) {
                    setOutputMap(result);
                    const outputName = sessionRef.current?.outputNames?.[0];
                    const logits = outputName ? result?.[outputName]?.data : null;
                    if (logits && logits.length > 0) {
                        const values = Array.from(logits);
                        const maxAct = Math.max(...values);
                        const exps = values.map(y => Math.exp(y - maxAct));
                        const denom = exps.reduce((a, b) => a + b, 0);
                        let topIdx = 0;
                        for (let i = 1; i < values.length; i += 1) {
                            if (values[i] > values[topIdx]) topIdx = i;
                        }
                        const topConfidence = denom > 0
                            ? Number(((exps[topIdx] / denom) * 100).toFixed(2))
                            : 0;
                        trackEvent('classification_complete', {
                            top_variety: getBreed(classes[topIdx]),
                            top_confidence: topConfidence,
                            is_low_confidence: topConfidence < 35,
                            duration_ms: Math.round(performance.now() - startTime),
                        });
                    }
                }
            });
        } catch (err) {
            if (!cancelled) {
                console.error('Inference failed:', err);
                setInferenceError('error.inference');
                trackEvent('classification_error', {
                    error_message: err?.message || 'unknown',
                });
            }
        }

        return () => {
            cancelled = true;
        };
    }, [loaded, data]);

    const outputData = outputMap && sessionRef.current
        ? outputMap[sessionRef.current.outputNames[0]]?.data
        : null;

    const isProcessingImage = !!file && !data && !imageError;
    const isRunningModel = loaded && !!data && !outputMap && !inferenceError;

    const renderStatusBanner = () => {
        if (modelError) {
            return (
                <Stack spacing={1.25}>
                    <ErrorSnackbar message={t(modelError)} />
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={startLoadModel}
                        sx={{ alignSelf: 'flex-start' }}
                    >
                        {t('model.retry')}
                    </Button>
                </Stack>
            );
        }
        if (imageError) {
            return <ErrorSnackbar message={t(imageError)} />;
        }
        if (inferenceError) {
            return <ErrorSnackbar message={t(inferenceError)} />;
        }
        if (!loaded && isLoading) {
            return <LoadingSnackbar message={t('status.loadingModel')} />;
        }
        if (isProcessingImage) {
            return <LoadingSnackbar message={t('status.loadingImage')} />;
        }
        if (isRunningModel) {
            return <LoadingSnackbar message={t('status.runningModel')} />;
        }
        if (loaded && !file) {
            return <InfoSnackbar message={t('status.addPhoto')} />;
        }
        if (!loaded && file) {
            return (
                <InfoSnackbar message={t('status.photoReady')} />
            );
        }
        if (loaded && outputData) {
            return <SuccessSnackbar message={t('status.complete')} />;
        }
        return null;
    };

    return (
        <Box
            sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', md: '360px 1fr' },
                gap: { xs: 3, md: 4 },
                alignItems: 'start',
            }}
        >
            {/* Left column: Photo input & quick samples */}
            <Stack spacing={2} sx={{ width: '100%' }}>
                <DropImageCard
                    setFile={handleSelectFile}
                    canvasRef={canvas}
                    fileLoaded={!!file}
                    onError={handleImageError}
                />

                <input
                    ref={manualInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={e => {
                        const selected = e.target.files?.[0];
                        if (selected) {
                            if (!selected.type.startsWith('image/')) {
                                handleImageError('drop.errorInvalid');
                            } else {
                                handleSelectFile(selected, 'file_picker');
                            }
                        }
                        e.target.value = '';
                    }}
                />

                <Stack direction="row" spacing={1.25} sx={{ justifyContent: 'center' }}>
                    <Button
                        variant={file ? 'outlined' : 'contained'}
                        color={file ? 'primary' : 'secondary'}
                        startIcon={<PhotoCameraIcon />}
                        onClick={() => manualInputRef.current?.click()}
                        fullWidth
                    >
                        {file ? t('action.replacePhoto') : t('action.choosePhoto')}
                    </Button>
                    {file && (
                        <Button
                            variant="outlined"
                            color="inherit"
                            startIcon={<DeleteOutlineIcon />}
                            onClick={handleClear}
                            sx={{ flexShrink: 0, borderColor: 'divider' }}
                        >
                            {t('action.clear')}
                        </Button>
                    )}
                </Stack>

                {/* Sample peppers */}
                <Box
                    sx={{
                        pt: 1,
                        borderTop: '1px solid',
                        borderColor: 'divider',
                    }}
                >
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        fontWeight={600}
                        sx={{ display: 'block', mb: 1, textAlign: 'center' }}
                    >
                        {t('samples.label')}
                    </Typography>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            flexWrap: 'wrap',
                            gap: { xs: 1, sm: 1.25 },
                            maxWidth: { xs: 210, sm: 'none' },
                            mx: 'auto',
                            pt: 0.5,
                        }}
                    >
                        {SAMPLE_VARIETIES.map(({ id: varietyId, rotate }) => {
                            const label = getBreed(varietyId);
                            const img = getBreedImg(varietyId);
                            const isActive = file === img;
                            return (
                                <Tooltip key={varietyId} title={label} arrow>
                                    <Box
                                        component="button"
                                        type="button"
                                        aria-label={t('samples.ariaLabel', { name: label })}
                                        onClick={() => handleSelectSample(varietyId)}
                                        sx={{
                                            p: '3px 3px 8px 3px',
                                            border: '1.5px solid',
                                            borderColor: isActive ? 'primary.main' : '#E6D9CD',
                                            borderRadius: '6px',
                                            bgcolor: '#FFFFFF',
                                            cursor: 'pointer',
                                            overflow: 'hidden',
                                            lineHeight: 0,
                                            transform: isActive ? 'rotate(0deg) translateY(-2px)' : `rotate(${rotate}deg)`,
                                            boxShadow: isActive
                                                ? '0 6px 14px rgba(198, 40, 40, 0.24)'
                                                : '0 3px 10px rgba(36, 24, 20, 0.1)',
                                            transition: 'transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 160ms ease, box-shadow 180ms ease',
                                            '&:hover': {
                                                transform: 'rotate(0deg) translateY(-4px) scale(1.06)',
                                                borderColor: isActive ? 'primary.main' : 'primary.light',
                                                boxShadow: '0 8px 18px rgba(36, 24, 20, 0.16)',
                                                zIndex: 2,
                                            },
                                        }}
                                    >
                                        <Avatar
                                            variant="square"
                                            src={img}
                                            alt={label}
                                            sx={{ width: 42, height: 42, borderRadius: '3px' }}
                                        />
                                    </Box>
                                </Tooltip>
                            );
                        })}
                    </Box>
                </Box>
            </Stack>

            {/* Right column: Model controls, status, & predictions */}
            <Stack spacing={2.5} sx={{ width: '100%', minWidth: 0 }}>
                {/* Model control bar */}
                <Card
                    sx={{
                        p: 2.25,
                        display: 'flex',
                        flexDirection: { xs: 'column', sm: 'row' },
                        alignItems: { xs: 'stretch', sm: 'center' },
                        justifyContent: 'space-between',
                        gap: 2,
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0 }}>
                        <Box
                            sx={{
                                width: 42,
                                height: 42,
                                borderRadius: 2.5,
                                bgcolor: loaded
                                    ? 'rgba(46, 111, 64, 0.1)'
                                    : 'rgba(198, 40, 40, 0.08)',
                                color: loaded ? 'secondary.main' : 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}
                        >
                            {loaded ? <CheckCircleIcon /> : <MemoryIcon />}
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" fontWeight={700}>
                                {loaded ? t('model.titleReady') : t('model.titleIdle')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                {loaded
                                    ? t('model.descReady')
                                    : t('model.descIdle')}
                            </Typography>
                        </Box>
                    </Box>

                    {!loaded && !isLoading && (
                        <Button
                            variant="contained"
                            color="primary"
                            startIcon={<DownloadIcon />}
                            onClick={startLoadModel}
                            sx={{ flexShrink: 0 }}
                        >
                            {t('model.loadButton')}
                        </Button>
                    )}

                    {loaded && (
                        <Chip
                            label={t('model.readyChip')}
                            color="secondary"
                            size="small"
                            sx={{ alignSelf: { xs: 'flex-start', sm: 'center' }, px: 1 }}
                        />
                    )}
                </Card>

                {/* Dynamic status banner */}
                {renderStatusBanner()}

                {/* Results or helpful empty state */}
                {outputData ? (
                    <Predictions output={outputData} />
                ) : (
                    <Card
                        sx={{
                            p: { xs: 2.5, sm: 3.5 },
                            bgcolor: 'rgba(255, 253, 251, 0.9)',
                            borderStyle: 'dashed',
                            borderColor: 'divider',
                            boxShadow: 'none',
                        }}
                    >
                        <Typography variant="subtitle1" fontWeight={700} gutterBottom>
                            {t('steps.heading')}
                        </Typography>
                        <Stack spacing={0} sx={{ mt: 2, position: 'relative' }}>
                            {[
                                {
                                    step: '1',
                                    title: t('steps.1.title'),
                                    desc: t('steps.1.desc'),
                                    done: loaded,
                                },
                                {
                                    step: '2',
                                    title: t('steps.2.title'),
                                    desc: t('steps.2.desc'),
                                    done: !!file,
                                },
                                {
                                    step: '3',
                                    title: t('steps.3.title'),
                                    desc: t('steps.3.desc'),
                                    done: !!outputData,
                                },
                            ].map((item, idx, arr) => (
                                <Box
                                    key={item.step}
                                    sx={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: 1.75,
                                        position: 'relative',
                                        pb: idx < arr.length - 1 ? 2.25 : 0,
                                    }}
                                >
                                    {idx < arr.length - 1 && (
                                        <Box
                                            aria-hidden="true"
                                            sx={{
                                                position: 'absolute',
                                                left: 13,
                                                top: 30,
                                                bottom: 4,
                                                borderLeft: '2px dashed',
                                                borderColor: item.done ? 'rgba(46, 111, 64, 0.35)' : '#E0D2C5',
                                            }}
                                        />
                                    )}
                                    <Box
                                        sx={{
                                            width: 28,
                                            height: 28,
                                            borderRadius: '50%',
                                            bgcolor: item.done ? 'secondary.main' : 'rgba(198, 40, 40, 0.09)',
                                            color: item.done ? '#FFFFFF' : 'primary.main',
                                            border: '1.5px solid',
                                            borderColor: item.done ? 'secondary.main' : 'rgba(198, 40, 40, 0.22)',
                                            fontSize: '0.82rem',
                                            fontWeight: 700,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            mt: 0.1,
                                            transition: 'background-color 220ms ease, color 220ms ease, transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                                            transform: item.done ? 'scale(1.06)' : 'scale(1)',
                                        }}
                                    >
                                        {item.done ? '✓' : item.step}
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" fontWeight={700}>
                                            {item.title}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.5, display: 'block', mt: 0.2 }}>
                                            {item.desc}
                                        </Typography>
                                    </Box>
                                </Box>
                            ))}
                        </Stack>
                    </Card>
                )}
            </Stack>
        </Box>
    );
}
