import React from 'react';
import InfoIcon from '@mui/icons-material/Info';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import CircularProgress from '@mui/material/CircularProgress';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';

const baseBannerSx = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 1.25,
    px: 2,
    py: 1.25,
    borderRadius: 2.5,
    border: '1px solid',
};

export function InfoSnackbar({ message }) {
    return (
        <Box
            role="status"
            sx={{
                ...baseBannerSx,
                bgcolor: 'rgba(198, 40, 40, 0.06)',
                borderColor: 'rgba(198, 40, 40, 0.22)',
                color: 'primary.dark',
            }}
        >
            <InfoIcon sx={{ fontSize: 20, flexShrink: 0 }} />
            <Typography variant="body2" fontWeight={600}>
                {message}
            </Typography>
        </Box>
    );
}

export function LoadingSnackbar({ message }) {
    return (
        <Box
            role="status"
            sx={{
                ...baseBannerSx,
                bgcolor: 'rgba(35, 24, 21, 0.04)',
                borderColor: 'divider',
                color: 'text.primary',
            }}
        >
            <CircularProgress size={18} thickness={5} color="primary" sx={{ flexShrink: 0 }} />
            <Typography variant="body2" fontWeight={600}>
                {message}
            </Typography>
        </Box>
    );
}

export function SuccessSnackbar({ message }) {
    return (
        <Box
            role="status"
            sx={{
                ...baseBannerSx,
                bgcolor: 'rgba(46, 111, 64, 0.08)',
                borderColor: 'rgba(46, 111, 64, 0.25)',
                color: 'secondary.dark',
            }}
        >
            <CheckCircleOutlineIcon sx={{ fontSize: 20, flexShrink: 0 }} />
            <Typography variant="body2" fontWeight={600}>
                {message}
            </Typography>
        </Box>
    );
}

export function ErrorSnackbar({ message }) {
    return (
        <Box
            role="alert"
            sx={{
                ...baseBannerSx,
                bgcolor: 'rgba(183, 28, 28, 0.08)',
                borderColor: 'rgba(183, 28, 28, 0.3)',
                color: 'error.main',
            }}
        >
            <ErrorOutlineIcon sx={{ fontSize: 20, flexShrink: 0 }} />
            <Typography variant="body2" fontWeight={600}>
                {message}
            </Typography>
        </Box>
    );
}
