import { createTheme } from '@mui/material/styles';

// Subtle warm paper grain SVG texture (tiny inline data URI, zero network cost)
const PAPER_GRAIN =
    "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.032'/%3E%3C/svg%3E\")";

const theme = createTheme({
    palette: {
        mode: 'light',
        primary: {
            main: '#C62828',
            dark: '#9E1B1B',
            light: '#EF5350',
            contrastText: '#FFFFFF',
        },
        secondary: {
            main: '#2E6F40',
            dark: '#1F4E2C',
            light: '#4C9360',
            contrastText: '#FFFFFF',
        },
        background: {
            default: '#FAF5EE',
            paper: '#FFFDF9',
        },
        text: {
            primary: '#241814',
            secondary: '#6B5850',
        },
        divider: '#E6D9CD',
        error: {
            main: '#B71C1C',
        },
        success: {
            main: '#2E6F40',
        },
        warning: {
            main: '#C46A17',
        },
    },
    typography: {
        fontFamily: '"Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        h1: {
            fontFamily: '"Fraunces", Georgia, serif',
            fontWeight: 700,
            letterSpacing: '-0.025em',
        },
        h2: {
            fontFamily: '"Fraunces", Georgia, serif',
            fontWeight: 600,
            letterSpacing: '-0.015em',
        },
        h5: {
            fontFamily: '"Fraunces", Georgia, serif',
            fontWeight: 600,
        },
        h6: {
            fontFamily: '"Fraunces", Georgia, serif',
            fontWeight: 600,
        },
        button: {
            textTransform: 'none',
            fontWeight: 600,
        },
    },
    shape: {
        borderRadius: 16,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                '@keyframes chiliFloat': {
                    '0%, 100%': { transform: 'translateY(0px)' },
                    '50%': { transform: 'translateY(-5px)' },
                },
                '@keyframes chiliWiggle': {
                    '0%, 100%': { transform: 'rotate(0deg)' },
                    '25%': { transform: 'rotate(-8deg)' },
                    '75%': { transform: 'rotate(6deg)' },
                },
                '@keyframes cardReveal': {
                    '0%': { opacity: 0, transform: 'translateY(10px)' },
                    '100%': { opacity: 1, transform: 'translateY(0)' },
                },
                body: {
                    backgroundColor: '#FAF5EE',
                    backgroundImage: [
                        PAPER_GRAIN,
                        'radial-gradient(ellipse 68% 42% at 15% -5%, rgba(198, 40, 40, 0.09), transparent 70%)',
                        'radial-gradient(ellipse 52% 38% at 88% 8%, rgba(224, 142, 38, 0.10), transparent 70%)',
                        'radial-gradient(ellipse 60% 45% at 50% 105%, rgba(46, 111, 64, 0.07), transparent 72%)',
                    ].join(', '),
                    minHeight: '100vh',
                    color: '#241814',
                },
                '@media (prefers-reduced-motion: reduce)': {
                    '*, *::before, *::after': {
                        animationDuration: '0.01ms !important',
                        animationIterationCount: '1 !important',
                        transitionDuration: '0.01ms !important',
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    border: '1px solid #E6D9CD',
                    boxShadow: '0 1px 2px rgba(36, 24, 20, 0.04), 0 10px 28px rgba(36, 24, 20, 0.06)',
                    backgroundImage: 'none',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                    paddingInline: 18,
                    paddingBlock: 9,
                    transition: 'transform 160ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 180ms ease, background-color 180ms ease',
                    '&:active': {
                        transform: 'scale(0.98)',
                    },
                },
                contained: {
                    boxShadow: '0 3px 10px rgba(198, 40, 40, 0.22)',
                    '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 6px 18px rgba(198, 40, 40, 0.28)',
                    },
                },
                containedSecondary: {
                    boxShadow: '0 3px 10px rgba(46, 111, 64, 0.2)',
                    '&:hover': {
                        transform: 'translateY(-1px)',
                        boxShadow: '0 6px 18px rgba(46, 111, 64, 0.26)',
                    },
                },
            },
        },
        MuiAccordion: {
            defaultProps: {
                disableGutters: true,
            },
            styleOverrides: {
                root: {
                    border: '1px solid #E6D9CD',
                    backgroundColor: '#FFFDF9',
                    boxShadow: '0 1px 2px rgba(36, 24, 20, 0.03)',
                    '&:before': {
                        display: 'none',
                    },
                    '&:not(:last-of-type)': {
                        borderBottom: 0,
                    },
                    '&:first-of-type': {
                        borderTopLeftRadius: 16,
                        borderTopRightRadius: 16,
                    },
                    '&:last-of-type': {
                        borderBottomLeftRadius: 16,
                        borderBottomRightRadius: 16,
                    },
                },
            },
        },
        MuiChip: {
            styleOverrides: {
                root: {
                    fontWeight: 600,
                },
            },
        },
    },
});

export default theme;
