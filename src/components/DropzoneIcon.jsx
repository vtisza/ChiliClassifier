import React from 'react';
import InsertPhotoIcon from '@mui/icons-material/InsertPhoto';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

export default function DropzoneIcon({ fileLoaded, isDragActive }) {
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
                <CheckCircleIcon sx={{ fontSize: 56, color: 'secondary.main' }} />
                <Typography variant="subtitle1" fontWeight={700} color="secondary.dark">
                    Drop to classify
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    Release your chili photo here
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
                gap: 1,
                pointerEvents: 'none',
            }}
        >
            <Box
                sx={{
                    width: 68,
                    height: 68,
                    borderRadius: '50%',
                    bgcolor: 'rgba(198, 40, 40, 0.08)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    mb: 0.5,
                }}
            >
                <InsertPhotoIcon sx={{ fontSize: 34, color: 'primary.main' }} />
            </Box>
            <Typography variant="subtitle1" fontWeight={700} color="text.primary">
                Drop a chili photo here
            </Typography>
            <Typography variant="body2" color="text.secondary">
                Click to browse, take a photo, or paste (Ctrl/⌘ + V)
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, opacity: 0.85 }}>
                JPG, PNG, WebP · Auto-cropped to 224×224
            </Typography>
        </Box>
    );
}
