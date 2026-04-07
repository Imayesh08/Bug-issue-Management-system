import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { BugProvider } from './context/BugContext';
import { RealtimeProvider } from './context/RealtimeContext';
import { GamificationProvider } from './context/GamificationContext';
import { ErrorBoundary, ProtectedRoute } from './components/ui/Guards';
import AppLayout from './components/layout/AppLayout';
import { CardSkeleton } from './components/ui/Skeleton';

const Login         = lazy(() => import('./pages/auth/Login'));
const Register      = lazy(() => import('./pages/auth/Register'));
const Dashboard     = lazy(() => import('./pages/dashboard/Dashboard'));
const Bugs          = lazy(() => import('./pages/bugs/Bugs'));
const Kanban        = lazy(() => import('./pages/kanban/Kanban'));
const Analytics     = lazy(() => import('./pages/analytics/Analytics'));
const Notifications = lazy(() => import('./pages/notifications/Notifications'));
const AIAssistant   = lazy(() => import('./pages/ai/AIAssistant'));
const Profile       = lazy(() => import('./pages/profile/Profile'));
const Leaderboard   = lazy(() => import('./pages/leaderboard/Leaderboard'));

function Loader() {
  return (
    <div className="p-6 space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => <CardSkeleton key={i} />)}
      </div>
      <CardSkeleton />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BugProvider>
          <RealtimeProvider>
            <GamificationProvider>
              <ErrorBoundary>
                <BrowserRouter>
                  <Suspense fallback={<Loader />}>
                    <Routes>
                      <Route path="/login"    element={<Login />} />
                      <Route path="/register" element={<Register />} />

                      <Route element={<ProtectedRoute />}>
                        <Route element={<AppLayout />}>
                          <Route path="/dashboard"     element={<Dashboard />} />
                          <Route path="/bugs"          element={<Bugs />} />
                          <Route path="/notifications" element={<Notifications />} />
                          <Route path="/profile"       element={<Profile />} />
                          <Route path="/leaderboard"   element={<Leaderboard />} />

                          <Route element={<ProtectedRoute allowedRoles={['admin', 'developer']} />}>
                            <Route path="/kanban" element={<Kanban />} />
                            <Route path="/ai"     element={<AIAssistant />} />
                          </Route>

                          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                            <Route path="/analytics" element={<Analytics />} />
                          </Route>
                        </Route>
                      </Route>

                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                    </Routes>
                  </Suspense>
                </BrowserRouter>
              </ErrorBoundary>

              <Toaster
                position="top-right"
                toastOptions={{
                  style: { borderRadius: '12px', padding: '12px 16px', fontSize: '14px', fontWeight: '500' },
                  success: { iconTheme: { primary: '#10b981', secondary: '#fff' } },
                  error:   { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
                }}
              />
            </GamificationProvider>
          </RealtimeProvider>
        </BugProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
