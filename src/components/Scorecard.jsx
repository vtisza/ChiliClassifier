import React, { useState } from 'react';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemAvatar from '@mui/material/ListItemAvatar';
import Typography from '@mui/material/Typography';
import Alert from '@mui/material/Alert';
import CloseIcon from '@mui/icons-material/Close';
import { ChiliPepperMark } from './ChiliArt';
import classes from './classes';
import { useI18n } from '../i18n';
import { trackEvent } from '../analytics';

export default function Scorecard({ items }) {
    const { t } = useI18n();
    const [selectedItem, setSelectedItem] = useState(null);

    if (!items || items.length === 0) return null;

    const topItem = items[0];
    const topConfidence = Number.parseFloat(topItem.percentage);
    const isLowConfidence = Number.isFinite(topConfidence) && topConfidence < 35;

    return (
        <>
            <Card sx={{ width: '100%', overflow: 'hidden' }}>
                <Box
                    sx={{
                        px: 2.5,
                        py: 2,
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1,
                        bgcolor: 'rgba(250, 246, 241, 0.7)',
                    }}
                >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <ChiliPepperMark size={20} color="#C62828" stemColor="#2E6F40" />
                        <Typography variant="subtitle1" fontWeight={700}>
                            {t('results.title')}
                        </Typography>
                    </Box>
                    <Typography variant="caption" color="text.secondary">
                        {t('results.hint')}
                    </Typography>
                </Box>

                {isLowConfidence && (
                    <Box sx={{ px: 2.5, pt: 2 }}>
                        <Alert
                            severity="warning"
                            sx={{
                                borderRadius: 2,
                                py: 0.5,
                                fontSize: '0.82rem',
                            }}
                        >
                            {t('results.lowConfidence', { count: classes.length })}
                        </Alert>
                    </Box>
                )}

                <List sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1.25 }}>
                    {items.map(({ avatar, name, percentage }, index) => {
                        const id = `${name}-${percentage}`;
                        const value = Math.max(0, Math.min(100, Number.parseFloat(percentage) || 0));
                        const isTop = index === 0;

                        return (
                            <ListItem
                                key={id}
                                onClick={() => {
                                    setSelectedItem({ avatar, name, percentage });
                                    trackEvent('prediction_preview_open', {
                                        variety: name,
                                        rank: index + 1,
                                        confidence: value,
                                    });
                                }}
                                sx={{
                                    px: 1.75,
                                    py: isTop ? 1.75 : 1.25,
                                    borderRadius: 3,
                                    border: '1px solid',
                                    borderColor: isTop ? 'rgba(198, 40, 40, 0.28)' : 'divider',
                                    bgcolor: isTop ? 'rgba(198, 40, 40, 0.04)' : 'background.paper',
                                    cursor: 'pointer',
                                    animation: 'cardReveal 320ms cubic-bezier(0.22, 1, 0.36, 1) both',
                                    animationDelay: `${index * 55}ms`,
                                    transition: 'border-color 160ms ease, background-color 160ms ease, transform 180ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease',
                                    '&:hover': {
                                        borderColor: isTop ? 'primary.main' : 'rgba(198, 40, 40, 0.4)',
                                        bgcolor: isTop ? 'rgba(198, 40, 40, 0.07)' : 'rgba(250, 245, 238, 0.9)',
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 6px 16px rgba(36, 24, 20, 0.07)',
                                    },
                                }}
                            >
                                <ListItemAvatar sx={{ minWidth: isTop ? 70 : 56 }}>
                                    <Avatar
                                        alt={t('results.imageAlt', { name })}
                                        src={avatar}
                                        variant="rounded"
                                        sx={{
                                            width: isTop ? 56 : 42,
                                            height: isTop ? 56 : 42,
                                            borderRadius: '8px',
                                            border: '2px solid #FFFFFF',
                                            boxShadow: '0 0 0 1px #E6D9CD, 0 3px 8px rgba(36, 24, 20, 0.1)',
                                        }}
                                    />
                                </ListItemAvatar>
                                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                                    <Box
                                        sx={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: 1,
                                            mb: 0.75,
                                        }}
                                    >
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                                            <Typography
                                                variant="caption"
                                                fontWeight={700}
                                                sx={{
                                                    color: isTop ? 'primary.contrastText' : 'text.secondary',
                                                    bgcolor: isTop ? 'primary.main' : 'rgba(35, 24, 21, 0.07)',
                                                    px: 0.85,
                                                    py: 0.15,
                                                    borderRadius: 1,
                                                    flexShrink: 0,
                                                }}
                                            >
                                                #{index + 1}
                                            </Typography>
                                            <Typography
                                                variant={isTop ? 'subtitle1' : 'body2'}
                                                fontWeight={isTop ? 700 : 600}
                                                noWrap
                                                title={name}
                                            >
                                                {name}
                                            </Typography>
                                            {isTop && (
                                                <Chip
                                                    label={t('results.topMatchChip')}
                                                    size="small"
                                                    color="primary"
                                                    variant="outlined"
                                                    sx={{
                                                        height: 20,
                                                        fontSize: '0.68rem',
                                                        display: { xs: 'none', sm: 'inline-flex' },
                                                    }}
                                                />
                                            )}
                                        </Box>
                                        <Typography
                                            variant={isTop ? 'subtitle1' : 'body2'}
                                            fontWeight={700}
                                            color={isTop ? 'primary.main' : 'text.primary'}
                                            sx={{ fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}
                                        >
                                            {percentage}%
                                        </Typography>
                                    </Box>
                                    <LinearProgress
                                        variant="determinate"
                                        value={value}
                                        color={isTop ? 'primary' : 'secondary'}
                                        sx={{
                                            height: isTop ? 8 : 6,
                                            borderRadius: 99,
                                            bgcolor: 'rgba(35, 24, 21, 0.08)',
                                            '& .MuiLinearProgress-bar': {
                                                borderRadius: 99,
                                            },
                                        }}
                                    />
                                </Box>
                            </ListItem>
                        );
                    })}
                </List>
            </Card>

            <Dialog
                open={!!selectedItem}
                onClose={() => setSelectedItem(null)}
                maxWidth="xs"
                fullWidth
                slotProps={{
                    paper: { sx: { borderRadius: 3 } },
                }}
            >
                {selectedItem && (
                    <>
                        <DialogTitle
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                pr: 1.5,
                            }}
                        >
                            <Box>
                                <Typography variant="h6" component="span" sx={{ display: 'block' }}>
                                    {selectedItem.name}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {t('results.referenceConfidence', { percentage: selectedItem.percentage })}
                                </Typography>
                            </Box>
                            <IconButton aria-label={t('common.closePreview')} onClick={() => setSelectedItem(null)}>
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent sx={{ pt: 0 }}>
                            <Box
                                component="img"
                                src={selectedItem.avatar}
                                alt={t('results.referenceAlt', { name: selectedItem.name })}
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
                    </>
                )}
            </Dialog>
        </>
    );
}
