import React from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Link from '@mui/material/Link';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import CookieOutlinedIcon from '@mui/icons-material/CookieOutlined';
import { useI18n } from '../i18n';

export default function CookieBanner({ open, onAccept, onDecline, onOpenPrivacy }) {
    const { t } = useI18n();

    if (!open) return null;

    return (
        <Box
            role="region"
            aria-label={t('cookie.ariaLabel')}
            sx={{
                position: 'fixed',
                bottom: { xs: 12, sm: 20 },
                left: { xs: 12, sm: 20 },
                right: { xs: 12, sm: 20 },
                zIndex: theme => theme.zIndex.snackbar,
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
            }}
        >
            <Paper
                elevation={8}
                sx={{
                    pointerEvents: 'auto',
                    width: '100%',
                    maxWidth: 680,
                    p: { xs: 2, sm: 2.5 },
                    borderRadius: 3,
                    border: '1px solid',
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    boxShadow: '0 12px 36px rgba(36, 24, 20, 0.16), 0 2px 6px rgba(36, 24, 20, 0.08)',
                    animation: 'cardReveal 260ms cubic-bezier(0.22, 1, 0.36, 1) both',
                }}
            >
                <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={{ xs: 2, sm: 2.5 }}
                    sx={{ alignItems: { xs: 'stretch', sm: 'center' } }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, flexGrow: 1, minWidth: 0 }}>
                        <Box
                            aria-hidden="true"
                            sx={{
                                width: 36,
                                height: 36,
                                borderRadius: 2,
                                bgcolor: 'rgba(198, 40, 40, 0.08)',
                                color: 'primary.main',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                                mt: 0.25,
                            }}
                        >
                            <CookieOutlinedIcon fontSize="small" />
                        </Box>
                        <Box sx={{ minWidth: 0 }}>
                            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.25 }}>
                                {t('cookie.title')}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', lineHeight: 1.5 }}>
                                {t('cookie.body')}
                                {onOpenPrivacy && (
                                    <>
                                        {' '}
                                        <Link
                                            component="button"
                                            type="button"
                                            underline="hover"
                                            onClick={onOpenPrivacy}
                                            sx={{ fontSize: 'inherit', fontFamily: 'inherit', verticalAlign: 'baseline' }}
                                        >
                                            {t('privacy.link')}
                                        </Link>
                                    </>
                                )}
                            </Typography>
                        </Box>
                    </Box>

                    <Stack
                        direction="row"
                        spacing={1}
                        sx={{
                            flexShrink: 0,
                            justifyContent: { xs: 'flex-end', sm: 'flex-start' },
                        }}
                    >
                        <Button
                            variant="outlined"
                            color="inherit"
                            size="small"
                            onClick={onDecline}
                            sx={{ borderColor: 'divider', whiteSpace: 'nowrap' }}
                        >
                            {t('cookie.decline')}
                        </Button>
                        <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            onClick={onAccept}
                            sx={{ whiteSpace: 'nowrap' }}
                        >
                            {t('cookie.accept')}
                        </Button>
                    </Stack>
                </Stack>
            </Paper>
        </Box>
    );
}
