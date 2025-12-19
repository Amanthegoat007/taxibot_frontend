import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import { AppThemeProvider } from './theme/ThemeProvider';
import { AuthProvider } from './auth/AuthContext';

import '@mantine/core/styles.css';
import '@fontsource/inter';
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      {/* <ThemeProvider> */}
        <AuthProvider>
        <AppThemeProvider>
  <App />
</AppThemeProvider>
        </AuthProvider>
      {/* </ThemeProvider> */}
    </BrowserRouter>
  </React.StrictMode>
);
