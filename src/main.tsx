import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CssBaseline, ThemeProvider } from '@mui/material'
import './index.css'
import App from './App.tsx'
import theme from './theme'
import { SavedEventsProvider } from './context/SavedEventsContext'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <SavedEventsProvider>
          <App />
        </SavedEventsProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
)
