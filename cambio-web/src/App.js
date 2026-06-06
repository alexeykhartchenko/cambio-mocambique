import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ExchangeRateProvider } from './contexts/ExchangeRateContext';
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
        <ExchangeRateProvider>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
          <Routes>
            <Route path="/login" element={<Login />} />
            
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Dashboard />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/taxas"
              element={
                <ProtectedRoute>
                  <Layout>
                    <ExchangeRates />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/operacoes"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Operacoes />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/usuarios"
              element={
                <ProtectedRoute requiredRole={UserRoles.ADMIN}>
                  <Layout>
                    <Users />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/alertas"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Alerts />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/auditoria"
              element={
                <ProtectedRoute requiredRole={UserRoles.ADMIN}>
                  <Layout>
                    <Audit />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route
              path="/configuracoes"
              element={
                <ProtectedRoute requiredRole={UserRoles.ADMIN}>
                  <Layout>
                    <Settings />
                  </Layout>
                </ProtectedRoute>
              }
            />
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ExchangeRateProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
