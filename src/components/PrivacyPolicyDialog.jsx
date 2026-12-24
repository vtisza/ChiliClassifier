import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import { useI18n } from '../i18n';
import { GA_MEASUREMENT_ID } from '../analytics';

export default function PrivacyPolicyDialog({ open, onClose }) {
    const { t } = useI18n();

    const sections = [
        {
            heading: t('privacy.imagesHeading'),
            body: t('privacy.imagesBody'),
        },
        {
            heading: t('privacy.analyticsHeading'),
            body: t('privacy.analyticsBody', { id: GA_MEASUREMENT_ID }),
        },
        {
            heading: t('privacy.storageHeading'),
            body: t('privacy.storageBody'),
        },
        {
            heading: t('privacy.controlHeading'),
            body: t('privacy.controlBody'),
        },
    ];

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="sm"
            fullWidth
            aria-labelledby="privacy-policy-title"
            slotProps={{ paper: { sx: { borderRadius: 3 } } }}
        >
            <DialogTitle
                id="privacy-policy-title"
                sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    pr: 1.5,
                }}
            >
                <Typography variant="h6" component="span">
                    {t('privacy.title')}
                </Typography>
                <IconButton aria-label={t('privacy.close')} onClick={onClose}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent dividers>
                <Stack spacing={2.25}>
                    {sections.map(section => (
                        <Box key={section.heading}>
                            <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                                {section.heading}
                            </Typography>
                            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                                {section.body}
                            </Typography>
                        </Box>
                    ))}
                    <Box>
                        <Typography variant="subtitle2" fontWeight={700} gutterBottom>
                            {t('privacy.contactHeading')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6 }}>
                            {t('privacy.contactBody')}{' '}
                            <Link href="https://tisza.dev" target="_blank" rel="noopener noreferrer">
                                tisza.dev
                            </Link>
                        </Typography>
                    </Box>
                </Stack>
            </DialogContent>
            <DialogActions sx={{ px: 3, py: 2 }}>
                <Button variant="contained" onClick={onClose}>
                    {t('privacy.close')}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
