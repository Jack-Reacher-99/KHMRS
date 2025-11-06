import React from 'react';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { useThemeStore } from './store/themeStore';
import { getTheme } from './theme';
import { AppRouter } from './routes/AppRouter';
import store from './store';
import socketService from './services/socketService';

// Make socket service globally available
window.socketService = socketService;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

function App() {
  const { mode } = useThemeStore();
  const theme = getTheme(mode);

  // Apply theme attribute to document for CSS variables
  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
  }, [mode]);

  return (
    <div style={{ width: '100vw', overflowX: 'hidden' }}>
      <Provider store={store}>
        <QueryClientProvider client={queryClient}>
          <ThemeProvider theme={theme}>
            <CssBaseline />
            <AppRouter />
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  background: theme.palette.mode === 'dark' ? '#1a1a1a' : '#ffffff',
                  color: theme.palette.mode === 'dark' ? '#ffffff' : '#1a202c',
                  border: `1px solid ${theme.palette.mode === 'dark' ? 'rgba(102, 126, 234, 0.2)' : 'rgba(102, 126, 234, 0.1)'}`,
                  borderRadius: '8px',
                  boxShadow: '0px 4px 12px rgba(102, 126, 234, 0.15)',
                },
              }}
            />
          </ThemeProvider>
        </QueryClientProvider>
      </Provider>
    </div>
  );
}

export default App;
