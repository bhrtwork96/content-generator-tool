import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import ContentGenerator from './components/ContentGenerator';
import Navbar from './components/Navbar';
import SharedContentView from './components/SharedContentView';

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" />;
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>

            } />
            <Route path="/generate" element={
              <ProtectedRoute>
                <ContentGenerator />
              </ProtectedRoute>
            } />
            <Route path="/shared/:shareId" element={<SharedContentView />} />
          </Routes>

        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;