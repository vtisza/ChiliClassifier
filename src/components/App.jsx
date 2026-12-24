import React, { useState, useCallback } from 'react';
import Classifier from './Classifier';
import VarietyExplorer from './VarietyExplorer';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import CollectionsOutlinedIcon from '@mui/icons-material/CollectionsOutlined';
import TranslateIcon from '@mui/icons-material/Translate';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import breeds from './classes';
import { getBreed, getBreedImg } from './utils';
import { LANGUAGES, useI18n } from '../i18n';
import { ChiliPepperMark, BotanicalDivider, HandDrawnAccent } from './ChiliArt';
import CookieBanner from './CookieBanner';
import PrivacyPolicyDialog from './PrivacyPolicyDialog';
import { getStoredConsent, updateConsent, trackEvent } from '../analytics';

const headingSx = {
    fontSize: theme => theme.typography.pxToRem(15),
    fontWeight: 600,
};

const HERO_POLAROIDS = [
    { id: 'Carolina_Reaper', rotate: -7, top: 8, left: 6, z: 1 },
    { id: 'Aji_Amarillo', rotate: 5, top: 0, left: 112, z: 2 },
    { id: 'Jalapeño_Pepper', rotate: -2, top: 52, left: 204, z: 1 },
];

function ChiliEmblem() {
    return (
        <Box
            sx={{
                width: 40,
                height: 40,
                borderRadius: '13px',
                bgcolor: 'primary.main',
                color: '#FFFDF9',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(198, 40, 40, 0.28), inset 0 1px 0 rgba(255,255,255,0.22)',
                flexShrink: 0,
                transform: 'rotate(-3deg)',
                transition: 'transform 220ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                '&:hover': {
                    transform: 'rotate(5deg) scale(1.06)',
                },
            }}
        >
            <ChiliPepperMark size={25} color="#FFFDF9" stemColor="#B7E4C7" />
        </Box>
    );
}

function HeroPolaroids() {
    return (
        <Box
            aria-hidden="true"
            sx={{
                display: { xs: 'none', md: 'block' },
                position: 'relative',
                width: 312,
                height: 152,
                flexShrink: 0,
            }}
        >
            {HERO_POLAROIDS.map(({ id, rotate, top, left, z }) => {
                const label = getBreed(id).replace(' Pepper', '');
                return (
                    <Box
                        key={id}
                        sx={{
                            position: 'absolute',
                            top,
                            left,
                            zIndex: z,
                            width: 96,
                            p: '6px 6px 18px 6px',
                            bgcolor: '#FFFFFF',
                            borderRadius: '4px',
                            border: '1px solid #E6D9CD',
                            boxShadow: '0 6px 18px rgba(36, 24, 20, 0.12)',
                            transform: `rotate(${rotate}deg)`,
                            transition: 'transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 240ms ease, z-index 0s',
                            '&:hover': {
                                transform: 'rotate(0deg) translateY(-6px) scale(1.06)',
                                boxShadow: '0 14px 28px rgba(36, 24, 20, 0.18)',
                                zIndex: 5,
                            },
                            // Small translucent masking-tape strip at top
                            '&::before': {
                                content: '""',
                                position: 'absolute',
                                top: -6,
                                left: '50%',
                                transform: 'translateX(-50%) rotate(-2deg)',
                                width: 32,
                                height: 11,
                                bgcolor: 'rgba(235, 219, 192, 0.72)',
                                borderRadius: '2px',
                                boxShadow: '0 1px 2px rgba(36, 24, 20, 0.08)',
                            },
                        }}
                    >
                        <Box
                            component="img"
                            src={getBreedImg(id)}
                            alt=""
                            sx={{
                                width: '100%',
                                aspectRatio: '1 / 1',
                                objectFit: 'cover',
                                display: 'block',
                                borderRadius: '2px',
                            }}
                        />
                        <Typography
                            variant="caption"
                            sx={{
                                position: 'absolute',
                                bottom: 2,
                                left: 4,
                                right: 4,
                                fontSize: '0.62rem',
                                fontFamily: '"Fraunces", Georgia, serif',
                                fontStyle: 'italic',
                                color: 'text.secondary',
                                textAlign: 'center',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                lineHeight: 1.2,
                            }}
                        >
                            {label}
                        </Typography>
                    </Box>
                );
            })}
        </Box>
    );
}

function App() {
    const { language, setLanguage, t } = useI18n();
    const [externalSample, setExternalSample] = useState(null);
    const [cookieBannerOpen, setCookieBannerOpen] = useState(() => getStoredConsent() === null);
    const [privacyOpen, setPrivacyOpen] = useState(false);
    const consumeExternalSample = useCallback(() => setExternalSample(null), []);

    const handleAcceptCookies = useCallback(() => {
        updateConsent('granted');
        setCookieBannerOpen(false);
    }, []);

    const handleDeclineCookies = useCallback(() => {
        updateConsent('denied');
        setCookieBannerOpen(false);
    }, []);

    const handleLanguageChange = useCallback(nextLang => {
        setLanguage(nextLang);
        trackEvent('language_change', { language: nextLang });
    }, [setLanguage]);

    const handleFaqToggle = useCallback(questionId => (_event, expanded) => {
        if (expanded) {
            trackEvent('faq_expand', { question_id: questionId });
        }
    }, []);

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <AppBar
                position="sticky"
                elevation={0}
                sx={{
                    bgcolor: 'rgba(250, 245, 238, 0.9)',
                    backdropFilter: 'blur(12px)',
                    color: 'text.primary',
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                }}
            >
                <Container maxWidth="lg">
                    <Toolbar disableGutters sx={{ gap: 1.5, minHeight: 64 }}>
                        <ChiliEmblem />
                        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                            <Typography variant="h6" noWrap sx={{ lineHeight: 1.15 }}>
                                {t('app.title')}
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: { xs: 'none', sm: 'block' } }}
                            >
                                {t('app.subtitle', { count: breeds.length })}
                            </Typography>
                        </Box>
                        <Chip
                            icon={<LockOutlinedIcon sx={{ fontSize: 15 }} />}
                            label={t('app.badgeOnDevice')}
                            size="small"
                            color="secondary"
                            variant="outlined"
                            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                        />
                        <FormControl size="small" sx={{ flexShrink: 0 }}>
                            <Select
                                value={language}
                                onChange={e => handleLanguageChange(e.target.value)}
                                inputProps={{ 'aria-label': t('app.languageLabel') }}
                                startAdornment={
                                    <TranslateIcon
                                        sx={{
                                            fontSize: 16,
                                            color: 'text.secondary',
                                            mr: 0.75,
                                            flexShrink: 0,
                                        }}
                                    />
                                }
                                renderValue={selected => {
                                    const entry = LANGUAGES.find(l => l.code === selected);
                                    return (
                                        <>
                                            <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                                                {entry?.shortLabel ?? selected}
                                            </Box>
                                            <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                                                {entry?.label ?? selected}
                                            </Box>
                                        </>
                                    );
                                }}
                                sx={{
                                    borderRadius: 2,
                                    bgcolor: 'background.paper',
                                    fontSize: '0.85rem',
                                    fontWeight: 600,
                                    '& .MuiSelect-select': {
                                        py: 0.75,
                                        pl: 1.25,
                                        pr: 3.5,
                                        display: 'flex',
                                        alignItems: 'center',
                                    },
                                }}
                            >
                                {LANGUAGES.map(lang => (
                                    <MenuItem key={lang.code} value={lang.code}>
                                        {lang.label}
                                    </MenuItem>
                                ))}
                            </Select>
                        </FormControl>
                    </Toolbar>
                </Container>
            </AppBar>

            <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 }, flexGrow: 1 }}>
                <Box
                    sx={{
                        mb: { xs: 3, md: 4.5 },
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 4,
                    }}
                >
                    <Box sx={{ maxWidth: 660 }}>
                        <Typography
                            variant="h1"
                            sx={{
                                fontSize: { xs: '1.9rem', sm: '2.5rem' },
                                lineHeight: 1.12,
                                mb: 1,
                            }}
                        >
                            {t('hero.title')}
                        </Typography>
                        <HandDrawnAccent sx={{ mb: 1.5 }} />
                        <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.65 }}>
                            {t('hero.bodyBefore')}
                            <strong>{t('hero.bodyStrong', { count: breeds.length })}</strong>
                            {t('hero.bodyAfter')}
                        </Typography>
                    </Box>
                    <HeroPolaroids />
                </Box>

                <Classifier
                    externalSample={externalSample}
                    onExternalSampleConsumed={consumeExternalSample}
                />

                {/* Searchable variety browser */}
                <Box sx={{ mt: { xs: 4, md: 6 } }}>
                    <Accordion onChange={(_event, expanded) => {
                        if (expanded) trackEvent('variety_explorer_open');
                    }}>
                        <AccordionSummary
                            expandIcon={<ExpandMoreIcon />}
                            aria-controls="varieties-content"
                            id="varieties-header"
                        >
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                                <CollectionsOutlinedIcon fontSize="small" color="primary" />
                                <Typography sx={headingSx}>
                                    {t('explorer.accordionTitle', { count: breeds.length })}
                                </Typography>
                            </Box>
                        </AccordionSummary>
                        <AccordionDetails sx={{ pt: 1, pb: 3 }}>
                            <VarietyExplorer onSelectSample={setExternalSample} />
                        </AccordionDetails>
                    </Accordion>
                </Box>

                <BotanicalDivider sx={{ mt: { xs: 4, md: 5 }, mb: { xs: 3, md: 3.5 } }} />

                {/* FAQ section */}
                <Box>
                    <Typography
                        variant="h6"
                        sx={{ mb: 1.75, px: 0.5 }}
                    >
                        {t('faq.heading')}
                    </Typography>
                    <Box>
                        <Accordion onChange={handleFaqToggle('how_to_use')}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel1a-content"
                                id="panel1a-header"
                            >
                                <Typography sx={headingSx}>{t('faq.q1')}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    {t('faq.a1', { count: breeds.length })}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion onChange={handleFaqToggle('chili_types')}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel2a-content"
                                id="panel2a-header"
                            >
                                <Typography sx={headingSx}>{t('faq.q2')}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    {t('faq.a2', {
                                        count: breeds.length,
                                        list: breeds.map(breed => getBreed(breed)).join(', '),
                                    })}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion onChange={handleFaqToggle('purpose')}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel3a-content"
                                id="panel3a-header"
                            >
                                <Typography sx={headingSx}>{t('faq.q3')}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    {t('faq.a3')}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion onChange={handleFaqToggle('privacy')}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel4a-content"
                                id="panel4a-header"
                            >
                                <Typography sx={headingSx}>{t('faq.q4')}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    {t('faq.a4')}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion onChange={handleFaqToggle('credits')}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel5a-content"
                                id="panel5a-header"
                            >
                                <Typography sx={headingSx}>{t('faq.q5')}</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    {t('faq.a5Part1')}
                                    <Link href="https://course.fast.ai/" target="_blank" rel="noopener noreferrer">
                                        {t('faq.a5Link1')}
                                    </Link>
                                    {t('faq.a5Part2')}
                                    <Link href="https://tisza.dev" target="_blank" rel="noopener noreferrer">
                                        {t('faq.a5Link2')}
                                    </Link>
                                    {t('faq.a5Part3')}
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                    </Box>
                </Box>
            </Container>

            <Box
                component="footer"
                sx={{
                    py: 3,
                    borderTop: '1px solid',
                    borderColor: 'divider',
                    textAlign: 'center',
                    bgcolor: 'rgba(255, 255, 255, 0.4)',
                }}
            >
                <Container maxWidth="lg">
                    <Box
                        sx={{
                            display: 'inline-flex',
                            flexDirection: { xs: 'column', sm: 'row' },
                            alignItems: 'center',
                            gap: { xs: 0.5, sm: 1 },
                            flexWrap: 'wrap',
                            justifyContent: 'center',
                        }}
                    >
                        <ChiliPepperMark size={18} color="#C62828" stemColor="#2E6F40" />
                        <Typography variant="caption" color="text.secondary">
                            {t('footer.text')}
                            {' · '}
                            <Link href="https://tisza.dev" target="_blank" rel="noopener noreferrer" color="inherit" underline="hover">
                                tisza.dev
                            </Link>
                            {' · '}
                            <Link
                                component="button"
                                type="button"
                                color="inherit"
                                underline="hover"
                                onClick={() => setCookieBannerOpen(true)}
                                sx={{ fontSize: 'inherit', fontFamily: 'inherit', verticalAlign: 'baseline' }}
                            >
                                {t('cookie.manage')}
                            </Link>
                            {' · '}
                            <Link
                                component="button"
                                type="button"
                                color="inherit"
                                underline="hover"
                                onClick={() => setPrivacyOpen(true)}
                                sx={{ fontSize: 'inherit', fontFamily: 'inherit', verticalAlign: 'baseline' }}
                            >
                                {t('privacy.link')}
                            </Link>
                        </Typography>
                    </Box>
                </Container>
            </Box>

            <CookieBanner
                open={cookieBannerOpen}
                onAccept={handleAcceptCookies}
                onDecline={handleDeclineCookies}
                onOpenPrivacy={() => setPrivacyOpen(true)}
            />
            <PrivacyPolicyDialog
                open={privacyOpen}
                onClose={() => setPrivacyOpen(false)}
            />
        </Box>
    );
}

export default App;
