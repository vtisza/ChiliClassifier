import { createTheme } from '@mui/material/styles';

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
            default: '#FAF6F1',
            paper: '#FFFFFF',
        },
        text: {
            primary: '#231815',
            secondary: '#665650',
        },
        divider: '#E8DDD4',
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
            letterSpacing: '-0.02em',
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
        borderRadius: 14,
    },
    components: {
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    backgroundColor: '#FAF6F1',
                    backgroundImage:
                        'radial-gradient(ellipse 80% 50% at 50% -10%, rgba(198, 40, 40, 0.08), transparent 70%)',
                    minHeight: '100vh',
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    border: '1px solid #E8DDD4',
                    boxShadow: '0 8px 30px rgba(35, 24, 21, 0.06)',
                    backgroundImage: 'none',
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    borderRadius: 10,
                    paddingInline: 18,
                    paddingBlock: 9,
                },
                contained: {
                    boxShadow: '0 4px 14px rgba(198, 40, 40, 0.25)',
                    '&:hover': {
                        boxShadow: '0 6px 18px rgba(198, 40, 40, 0.32)',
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
                    border: '1px solid #E8DDD4',
                    boxShadow: 'none',
                    '&:before': {
                        display: 'none',
                    },
                    '&:not(:last-of-type)': {
                        borderBottom: 0,
                    },
                    '&:first-of-type': {
                        borderTopLeftRadius: 14,
                        borderTopRightRadius: 14,
                    },
                    '&:last-of-type': {
                        borderBottomLeftRadius: 14,
                        borderBottomRightRadius: 14,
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
