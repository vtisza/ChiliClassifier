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

const SAMPLE_VARIETIES = [
    'Carolina_Reaper',
    'Habanero_Pepper',
    'Jalapeño_Pepper',
    'Bell_Pepper',
    'Cayenne_Pepper',
    'Scotch_Bonnet_Pepper',
];

export default function Classifier({ externalSample, onExternalSampleConsumed }) {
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
        try {
            sessionRef.current = await loadModel();
            setLoaded(true);
        } catch (err) {
            console.error('Failed to load model:', err);
            setModelError('Could not load the model. Please check your connection and try again.');
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, loaded]);

    const handleSelectFile = useCallback(nextFile => {
        setImageError(null);
        setInferenceError(null);
        setData(null);
        setOutputMap(null);
        setFile(nextFile);
    }, []);

    const handleSelectSample = useCallback(varietyId => {
        const imgUrl = getBreedImg(varietyId);
        handleSelectFile(imgUrl);
    }, [handleSelectFile]);

    useEffect(() => {
        if (externalSample) {
            handleSelectSample(externalSample);
            onExternalSampleConsumed?.();
        }
    }, [externalSample, handleSelectSample, onExternalSampleConsumed]);

    const handleClear = useCallback(() => {
        setFile(null);
        setData(null);
        setOutputMap(null);
        setImageError(null);
        setInferenceError(null);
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
                        handleSelectFile(blob);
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
                setImageError('Could not read that image. Please try another photo.');
                setFile(null);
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

        try {
            runModel(sessionRef.current, data, result => {
                if (!cancelled) {
                    setOutputMap(result);
                }
            });
        } catch (err) {
            if (!cancelled) {
                console.error('Inference failed:', err);
                setInferenceError('Classification failed. Please try a different photo.');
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
                    <ErrorSnackbar message={modelError} />
                    <Button
                        variant="outlined"
                        startIcon={<RefreshIcon />}
                        onClick={startLoadModel}
                        sx={{ alignSelf: 'flex-start' }}
                    >
                        Retry loading model
                    </Button>
                </Stack>
            );
        }
        if (imageError) {
            return <ErrorSnackbar message={imageError} />;
        }
        if (inferenceError) {
            return <ErrorSnackbar message={inferenceError} />;
        }
        if (!loaded && isLoading) {
            return <LoadingSnackbar message="Loading model..." />;
        }
        if (isProcessingImage) {
            return <LoadingSnackbar message="Loading image..." />;
        }
        if (isRunningModel) {
            return <LoadingSnackbar message="Running model..." />;
        }
        if (loaded && !file) {
            return <InfoSnackbar message="Add or take a picture..." />;
        }
        if (!loaded && file) {
            return (
                <InfoSnackbar message="Photo ready — load the model to identify this chili pepper." />
            );
        }
        if (loaded && outputData) {
            return <SuccessSnackbar message="Classification complete. Try another photo anytime!" />;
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
                    onError={setImageError}
                />

                <input
                    ref={manualInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    onChange={e => {
                        const selected = e.target.files?.[0];
                        if (selected) {
                            handleSelectFile(selected);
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
                        {file ? 'Replace photo' : 'Choose photo'}
                    </Button>
                    {file && (
                        <Button
                            variant="outlined"
                            color="inherit"
                            startIcon={<DeleteOutlineIcon />}
                            onClick={handleClear}
                            sx={{ flexShrink: 0, borderColor: 'divider' }}
                        >
                            Clear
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
                        Or try a sample pepper:
                    </Typography>
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            flexWrap: 'wrap',
                            gap: 1,
                        }}
                    >
                        {SAMPLE_VARIETIES.map(varietyId => {
                            const label = getBreed(varietyId);
                            const img = getBreedImg(varietyId);
                            const isActive = file === img;
                            return (
                                <Tooltip key={varietyId} title={label} arrow>
                                    <Box
                                        component="button"
                                        type="button"
                                        aria-label={`Try sample ${label}`}
                                        onClick={() => handleSelectSample(varietyId)}
                                        sx={{
                                            p: 0,
                                            border: '2px solid',
                                            borderColor: isActive ? 'primary.main' : 'transparent',
                                            borderRadius: 2,
                                            bgcolor: 'transparent',
                                            cursor: 'pointer',
                                            overflow: 'hidden',
                                            lineHeight: 0,
                                            boxShadow: '0 2px 8px rgba(35, 24, 21, 0.1)',
                                            transition: 'transform 150ms ease, border-color 150ms ease',
                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                borderColor: 'primary.light',
                                            },
                                        }}
                                    >
                                        <Avatar
                                            variant="square"
                                            src={img}
                                            alt={label}
                                            sx={{ width: 46, height: 46 }}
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
                                {loaded ? 'ResNet-18 Model Ready' : 'In-Browser AI Model'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                                {loaded
                                    ? 'Runs locally via WebAssembly — images never leave your device.'
                                    : 'Downloaded once and cached in your browser for private inference.'}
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
                            Load model (48 MB)
                        </Button>
                    )}

                    {loaded && (
                        <Chip
                            label="Ready"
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
                            How it works
                        </Typography>
                        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                            {[
                                {
                                    step: '1',
                                    title: 'Load the neural network',
                                    desc: 'Click "Load model (48 MB)" to initialize the ResNet-18 classifier locally in your browser.',
                                    done: loaded,
                                },
                                {
                                    step: '2',
                                    title: 'Add a chili photo',
                                    desc: 'Drop an image, choose from your device, paste from clipboard, or click a sample thumbnail.',
                                    done: !!file,
                                },
                                {
                                    step: '3',
                                    title: 'Get your top 5 matches',
                                    desc: 'See ranked varieties with confidence percentages and compare with reference photos.',
                                    done: !!outputData,
                                },
                            ].map(item => (
                                <Box
                                    key={item.step}
                                    sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}
                                >
                                    <Box
                                        sx={{
                                            width: 26,
                                            height: 26,
                                            borderRadius: '50%',
                                            bgcolor: item.done ? 'secondary.main' : 'rgba(198, 40, 40, 0.1)',
                                            color: item.done ? '#FFFFFF' : 'primary.main',
                                            fontSize: '0.8rem',
                                            fontWeight: 700,
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            flexShrink: 0,
                                            mt: 0.15,
                                        }}
                                    >
                                        {item.done ? '✓' : item.step}
                                    </Box>
                                    <Box>
                                        <Typography variant="body2" fontWeight={700}>
                                            {item.title}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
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
