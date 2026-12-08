import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from '@/components/common/ErrorBoundary'
import { ThemeProvider } from '@/components/common/ThemeProvider'
import { ToastProvider } from '@/components/common/ToastProvider'
import { BrandingProvider } from '@/lib/branding'
import { ApplyPage } from '@/pages/ApplyPage'
import { SuccessPage } from '@/pages/SuccessPage'
import { RecruiterDashboardPage } from '@/pages/RecruiterDashboardPage'

export function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <BrandingProvider>
          <ToastProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<ApplyPage />} />
                <Route path="/apply" element={<ApplyPage />} />
                <Route path="/success" element={<SuccessPage />} />
                <Route path="/recruiter" element={<RecruiterDashboardPage />} />
                <Route path="/admin" element={<RecruiterDashboardPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </ToastProvider>
        </BrandingProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
