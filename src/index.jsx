import React from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from './theme';
import { I18nProvider } from './i18n';
import App from './components/App';
import { initAnalytics } from './analytics';
import * as serviceWorker from './serviceWorker';

initAnalytics();

const root = createRoot(document.getElementById('root'));
root.render(
    <ThemeProvider theme={theme}>
        <CssBaseline />
        <I18nProvider>
            <App />
        </I18nProvider>
    </ThemeProvider>
);

serviceWorker.register();
