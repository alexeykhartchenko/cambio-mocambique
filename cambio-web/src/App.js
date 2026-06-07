import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ExchangeRateProvider } from './contexts/ExchangeRateContext';
import { ThemeProvider } from './contexts/ThemeContext';
import ProtectedRoute from './components/common/ProtectedRoute';
import Layout from './components/Layout/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ExchangeRates from './pages/ExchangeRates';
import Operacoes from './pages/Operacoes';
import Users from './pages/Users';
import Alerts from './pages/Alerts';
import Audit from './pages/Audit';
import Settings from './pages/Settings';
import { UserRoles } from './types/enums';

function App() {
  return (
    <Router>
      <AuthProvider>
        <ThemeProvider>
          <ExchangeRateProvider>
          <Toaster
            position="top-right"
            gutter={8}
            toastOptions={{
              duration: 4000,
              style: {
                borderRadius: '14px',
                padding: '16px 20px',
                fontSize: '14px',
                fontWeight: 500,
                boxShadow: '0 10px 40px rgba(0,0,0,0.15), 0 0 0 1px rgba(255,255,255,0.05)',
              },
              success: {
                iconTheme: { primary: '#10b981', secondary: '#fff' },
                style: {
                  background: '#f0fdf4',
                  color: '#166534',
                  border: '1px solid rgba(16, 185, 129, 0.2)',
                },
              },
              error: {
                iconTheme: { primary: '#ef4444', secondary: '#fff' },
                style: {
                  background: '#fef2f2',
                  color: '#991b1b',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                },
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={<ProtectedRoute forbiddenRoles={[UserRoles.OPERATOR, UserRoles.VIEWER]} redirectTo="/operacoes"><Layout><Dashboard /></Layout></ProtectedRoute>} />
            <Route path="/taxas" element={<ProtectedRoute><Layout><ExchangeRates /></Layout></ProtectedRoute>} />
            <Route path="/operacoes" element={<ProtectedRoute><Layout><Operacoes /></Layout></ProtectedRoute>} />
            <Route path="/usuarios" element={<ProtectedRoute requiredRole={UserRoles.ADMIN}><Layout><Users /></Layout></ProtectedRoute>} />
            <Route path="/alertas" element={<ProtectedRoute><Layout><Alerts /></Layout></ProtectedRoute>} />
            <Route path="/auditoria" element={<ProtectedRoute requiredRole={UserRoles.ADMIN}><Layout><Audit /></Layout></ProtectedRoute>} />
            <Route path="/configuracoes" element={<ProtectedRoute requiredRole={UserRoles.ADMIN}><Layout><Settings /></Layout></ProtectedRoute>} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
          </ExchangeRateProvider>
        </ThemeProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
