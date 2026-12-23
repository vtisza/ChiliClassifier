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
import LocalFireDepartmentIcon from '@mui/icons-material/LocalFireDepartment';
import CollectionsOutlinedIcon from '@mui/icons-material/CollectionsOutlined';
import TranslateIcon from '@mui/icons-material/Translate';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import breeds from './classes';
import { getBreed } from './utils';
import { LANGUAGES, useI18n } from '../i18n';

const headingSx = {
    fontSize: theme => theme.typography.pxToRem(15),
    fontWeight: 600,
};

function ChiliEmblem() {
    return (
        <Box
            sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(198, 40, 40, 0.28)',
                flexShrink: 0,
            }}
        >
            <LocalFireDepartmentIcon sx={{ fontSize: 22 }} />
        </Box>
    );
}

function App() {
    const { language, setLanguage, t } = useI18n();
    const [externalSample, setExternalSample] = useState(null);
    const consumeExternalSample = useCallback(() => setExternalSample(null), []);

    return (
        <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <AppBar
                position="sticky"
                elevation={0}
                sx={{
                    bgcolor: 'rgba(250, 246, 241, 0.88)',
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
                                onChange={e => setLanguage(e.target.value)}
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
                <Box sx={{ mb: { xs: 3, md: 4 }, maxWidth: 680 }}>
                    <Typography
                        variant="h1"
                        sx={{
                            fontSize: { xs: '1.85rem', sm: '2.35rem' },
                            lineHeight: 1.15,
                            mb: 1.25,
                        }}
                    >
                        {t('hero.title')}
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        {t('hero.bodyBefore')}
                        <strong>{t('hero.bodyStrong', { count: breeds.length })}</strong>
                        {t('hero.bodyAfter')}
                    </Typography>
                </Box>

                <Classifier
                    externalSample={externalSample}
                    onExternalSampleConsumed={consumeExternalSample}
                />

                {/* Searchable variety browser */}
                <Box sx={{ mt: { xs: 4, md: 6 } }}>
                    <Accordion>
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

                {/* FAQ section */}
                <Box sx={{ mt: { xs: 4, md: 5 } }}>
                    <Typography
                        variant="h6"
                        sx={{ mb: 1.75, px: 0.5 }}
                    >
                        {t('faq.heading')}
                    </Typography>
                    <Box>
                        <Accordion>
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
                        <Accordion>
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
                        <Accordion>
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
                        <Accordion>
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
                        <Accordion>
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
                    <Typography variant="caption" color="text.secondary">
                        {t('footer.text')}
                        {' · '}
                        <Link href="https://tisza.dev" target="_blank" rel="noopener noreferrer" color="inherit" underline="hover">
                            tisza.dev
                        </Link>
                    </Typography>
                </Container>
            </Box>
        </Box>
    );
}

export default App;
