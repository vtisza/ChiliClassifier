import React from 'react';
import InsertPhotoIcon from '@mui/icons-material/InsertPhoto';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { ChiliDropIllustration } from './ChiliArt';
import { useI18n } from '../i18n';

export default function DropzoneIcon({ fileLoaded, isDragActive }) {
    const { t } = useI18n();
    if (fileLoaded) {
        return null;
    }

    if (isDragActive) {
        return (
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    px: 3,
                    gap: 1,
                    pointerEvents: 'none',
                }}
            >
                <Box sx={{ position: 'relative', mb: 0.5 }}>
                    <ChiliDropIllustration active />
                    <Box
                        sx={{
                            position: 'absolute',
                            right: 2,
                            bottom: 2,
                            bgcolor: '#FFFFFF',
                            borderRadius: '50%',
                            display: 'flex',
                            p: 0.25,
                            boxShadow: '0 2px 8px rgba(46, 111, 64, 0.28)',
                        }}
                    >
                        <CheckCircleIcon sx={{ fontSize: 22, color: 'secondary.main' }} />
                    </Box>
                </Box>
                <Typography variant="subtitle1" fontWeight={700} color="secondary.dark">
                    {t('drop.activeTitle')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {t('drop.activeSubtitle')}
                </Typography>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                textAlign: 'center',
                px: 3,
                gap: 0.75,
                pointerEvents: 'none',
            }}
        >
            <Box
                sx={{
                    position: 'relative',
                    mb: 0.75,
                    animation: 'chiliFloat 4.2s ease-in-out infinite',
                }}
            >
                <ChiliDropIllustration />
                <Box
                    sx={{
                        position: 'absolute',
                        right: 4,
                        bottom: 4,
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        bgcolor: '#FFFFFF',
                        border: '1px solid #E6D9CD',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 3px 10px rgba(36, 24, 20, 0.1)',
                    }}
                >
                    <InsertPhotoIcon sx={{ fontSize: 16, color: 'primary.main' }} />
                </Box>
            </Box>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                {t('drop.idleTitle')}
            </Typography>
            <Typography variant="body2" color="text.secondary">
                {t('drop.idleSubtitle')}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, opacity: 0.8 }}>
                {t('drop.idleHint')}
            </Typography>
        </Box>
    );
}
