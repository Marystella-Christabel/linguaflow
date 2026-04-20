import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Header from './components/Header';
import TranslatorPanel from './components/TranslatorPanel';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';

// Protected route wrapper
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (!isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }
  return children;
};

// Public route wrapper — redirect to home if already authenticated
const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useSelector((state) => state.auth);
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  return (
    <Routes>
      {/* Auth routes */}
      <Route
        path="/signin"
        element={
          <PublicRoute>
            <SignIn />
          </PublicRoute>
        }
      />
      <Route
        path="/signup"
        element={
          <PublicRoute>
            <SignUp />
          </PublicRoute>
        }
      />

      {/* Protected main app */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <>
              <Header />
              <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                <div style={{ textAlign: 'center', marginTop: '40px' }}>
                     <h1 className="animate-float" style={{ fontSize: '48px', margin: '0 0 16px', background: 'linear-gradient(90deg, var(--color-blue), var(--color-yellow))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Bridge the World</h1>
                     <p style={{ color: 'var(--color-text-secondary)', fontSize: '18px' }}>Translate any language to any destination instantly.</p>
                </div>
                <TranslatorPanel />
              </main>
            </>
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
