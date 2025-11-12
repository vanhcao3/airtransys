import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { Provider } from 'react-redux'
import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { store, persistor } from './stores'
import { queryClient } from './lib/queryClient'
import { NotificationProvider } from './components/NotificationContext.tsx'
import { SocketProvider } from './contexts/SocketContext.tsx'
import { BrowserRouter } from 'react-router-dom'
import { AppThemeProvider } from './theme'
import { PersistGate } from 'redux-persist/integration/react'

import './index.css'
import './i18n'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <AppThemeProvider>
            <BrowserRouter>
              <NotificationProvider>
                <SocketProvider>
                  <App />
                </SocketProvider>
              </NotificationProvider>
            </BrowserRouter>
          </AppThemeProvider>
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  </StrictMode>,
)
