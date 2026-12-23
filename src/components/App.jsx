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
import breeds from './classes';
import { getBreed } from './utils';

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
                                Chili Pepper Classifier
                            </Typography>
                            <Typography
                                variant="caption"
                                color="text.secondary"
                                sx={{ display: { xs: 'none', sm: 'block' } }}
                            >
                                Visual identification for {breeds.length} pepper cultivars
                            </Typography>
                        </Box>
                        <Chip
                            icon={<LockOutlinedIcon sx={{ fontSize: 15 }} />}
                            label="100% On-Device"
                            size="small"
                            color="secondary"
                            variant="outlined"
                            sx={{ display: { xs: 'none', sm: 'inline-flex' } }}
                        />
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
                        Identify your chili pepper in seconds.
                    </Typography>
                    <Typography variant="body1" color="text.secondary">
                        Upload or snap a photo of a chili pepper to get instant top-5 predictions across{' '}
                        <strong>{breeds.length} varieties</strong> — powered by a ResNet-18 model running completely inside your browser.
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
                                    Browse all {breeds.length} supported chili varieties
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
                        Frequently Asked Questions
                    </Typography>
                    <Box>
                        <Accordion>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel1a-content"
                                id="panel1a-header"
                            >
                                <Typography sx={headingSx}>How do I use this?</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    First load the model, then tap the dropzone to take or choose a photo, drag and drop an image file onto it, paste an image from your clipboard, or click one of the sample peppers. Note that {breeds.length} different chili types are supported — if your image shows a different variety, the prediction will not be accurate.
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel2a-content"
                                id="panel2a-header"
                            >
                                <Typography sx={headingSx}>What chili types does the classifier know?</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    The dataset for this classifier was collected from web search. Training dataset contains {breeds.length} different types.
                                    Here is a list of all of them: {breeds.map(breed => getBreed(breed)).join(', ')}.
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel3a-content"
                                id="panel3a-header"
                            >
                                <Typography sx={headingSx}>What is this good for?</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    This app helps fellow chili lovers identify their pepper varieties. It is also a showcase of how deep learning can solve fine-grained visual recognition tasks right in the browser.
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel4a-content"
                                id="panel4a-header"
                            >
                                <Typography sx={headingSx}>What happens to my data?</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    No image that you take with or add to this application is uploaded or stored on any server. Your images never leave your device, because all preprocessing and neural network inference run locally in your browser via WebAssembly.
                                </Typography>
                            </AccordionDetails>
                        </Accordion>
                        <Accordion>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls="panel5a-content"
                                id="panel5a-header"
                            >
                                <Typography sx={headingSx}>Credits</Typography>
                            </AccordionSummary>
                            <AccordionDetails>
                                <Typography variant="body2" color="text.secondary">
                                    The machine learning workflow and training concepts come from the excellent{' '}
                                    <Link href="https://course.fast.ai/" target="_blank" rel="noopener noreferrer">
                                        fast.ai course
                                    </Link>
                                    . The original web app template was inspired by{' '}
                                    <Link href="https://github.com/davidpfahler/react-ml-app/" target="_blank" rel="noopener noreferrer">
                                        David Pfahler
                                    </Link>
                                    .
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
                        Deep Chili Classifier · Powered by ONNX Runtime Web &amp; ResNet-18 · All inference runs locally in your browser
                    </Typography>
                </Container>
            </Box>
        </Box>
    );
}

export default App;
