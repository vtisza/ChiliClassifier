import React, { useMemo, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import classes from './classes';
import { getBreed, getBreedImg } from './utils';
import { useI18n } from '../i18n';
import { trackEvent } from '../analytics';

export default function VarietyExplorer({ onSelectSample }) {
    const { t } = useI18n();
    const [query, setQuery] = useState('');
    const [previewVariety, setPreviewVariety] = useState(null);

    const varieties = useMemo(
        () => classes.map(id => ({
            id,
            name: getBreed(id),
            image: getBreedImg(id),
        })),
        []
    );

    const filtered = useMemo(() => {
        const trimmed = query.trim().toLowerCase();
        if (!trimmed) return varieties;
        return varieties.filter(v => v.name.toLowerCase().includes(trimmed));
    }, [query, varieties]);

    return (
        <Box>
            <Box
                sx={{
                    display: 'flex',
                    flexDirection: { xs: 'column', sm: 'row' },
                    alignItems: { xs: 'stretch', sm: 'center' },
                    justifyContent: 'space-between',
                    gap: 1.5,
                    mb: 2,
                }}
            >
                <TextField
                    size="small"
                    placeholder={t('explorer.searchPlaceholder', { count: varieties.length })}
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <SearchIcon fontSize="small" color="action" />
                                </InputAdornment>
                            ),
                            endAdornment: query ? (
                                <InputAdornment position="end">
                                    <IconButton
                                        size="small"
                                        aria-label={t('explorer.clearSearch')}
                                        onClick={() => setQuery('')}
                                    >
                                        <CloseIcon fontSize="small" />
                                    </IconButton>
                                </InputAdornment>
                            ) : null,
                        },
                    }}
                    sx={{
                        maxWidth: { sm: 340 },
                        width: '100%',
                        bgcolor: 'background.paper',
                        borderRadius: 2,
                    }}
                />
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    {t('explorer.showing', { shown: filtered.length, total: varieties.length })}
                </Typography>
            </Box>

            {filtered.length === 0 ? (
                <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
                    {t('explorer.noMatch', { query })}
                </Typography>
            ) : (
                <Box
                    sx={{
                        display: 'grid',
                        gridTemplateColumns: {
                            xs: 'repeat(2, minmax(0, 1fr))',
                            sm: 'repeat(3, minmax(0, 1fr))',
                            md: 'repeat(4, minmax(0, 1fr))',
                            lg: 'repeat(6, minmax(0, 1fr))',
                        },
                        gap: 1.5,
                        maxHeight: 420,
                        overflowY: 'auto',
                        px: 0.75,
                        py: 0.5,
                    }}
                >
                    {filtered.map((variety, index) => (
                        <Card
                            key={variety.id}
                            elevation={0}
                            sx={{
                                borderRadius: 2.5,
                                overflow: 'hidden',
                                border: '1px solid',
                                borderColor: 'divider',
                                bgcolor: '#FFFFFF',
                                boxShadow: '0 2px 8px rgba(36, 24, 20, 0.04)',
                                transition: 'border-color 160ms ease, transform 200ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 200ms ease',
                                '&:hover': {
                                    borderColor: 'primary.main',
                                    transform: `translateY(-3px) rotate(${index % 2 === 0 ? -1.2 : 1.2}deg)`,
                                    boxShadow: '0 8px 18px rgba(36, 24, 20, 0.1)',
                                },
                            }}
                        >
                            <CardActionArea
                                onClick={() => {
                                    setPreviewVariety(variety);
                                    trackEvent('variety_preview_open', { variety: variety.name });
                                }}
                                sx={{ p: '6px 6px 0 6px' }}
                            >
                                <Box
                                    component="img"
                                    src={variety.image}
                                    alt={variety.name}
                                    loading="lazy"
                                    sx={{
                                        width: '100%',
                                        aspectRatio: '1 / 1',
                                        objectFit: 'cover',
                                        display: 'block',
                                        borderRadius: '6px',
                                    }}
                                />
                                <Typography
                                    variant="caption"
                                    fontWeight={600}
                                    sx={{
                                        display: 'block',
                                        px: 0.75,
                                        py: 0.9,
                                        textAlign: 'center',
                                        fontFamily: '"Fraunces", Georgia, serif',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                    }}
                                >
                                    {variety.name}
                                </Typography>
                            </CardActionArea>
                        </Card>
                    ))}
                </Box>
            )}

            <Dialog
                open={!!previewVariety}
                onClose={() => setPreviewVariety(null)}
                maxWidth="xs"
                fullWidth
                slotProps={{ paper: { sx: { borderRadius: 3 } } }}
            >
                {previewVariety && (
                    <>
                        <DialogTitle
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                pr: 1.5,
                            }}
                        >
                            <Typography variant="h6" component="span">
                                {previewVariety.name}
                            </Typography>
                            <IconButton aria-label={t('common.closePreview')} onClick={() => setPreviewVariety(null)}>
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent sx={{ pt: 0 }}>
                            <Box
                                component="img"
                                src={previewVariety.image}
                                alt={previewVariety.name}
                                sx={{
                                    width: '100%',
                                    aspectRatio: '1 / 1',
                                    objectFit: 'cover',
                                    borderRadius: 2.5,
                                    border: '1px solid',
                                    borderColor: 'divider',
                                }}
                            />
                        </DialogContent>
                        {onSelectSample && (
                            <DialogActions sx={{ px: 3, pb: 2.5 }}>
                                <Button
                                    variant="contained"
                                    fullWidth
                                    onClick={() => {
                                        trackEvent('variety_try_sample', { variety: previewVariety.name });
                                        onSelectSample(previewVariety.id);
                                        setPreviewVariety(null);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                >
                                    {t('explorer.tryPhoto')}
                                </Button>
                            </DialogActions>
                        )}
                    </>
                )}
            </Dialog>
        </Box>
    );
}
