import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, AuthenticateWithRedirectCallback, useUser } from '@clerk/clerk-react';
import './index.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Offres from './pages/Offres';
import OfferDetail from './pages/OfferDetail';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';

const clerkPubKey = process.env.REACT_APP_CLERK_PUBLISHABLE_KEY;
console.log('Clerk key:', clerkPubKey);

function AppContent() {
  const [user, setUser] = useState(null);
  const { user: clerkUser, isSignedIn, isLoaded } = useUser();

  // Charge le user depuis localStorage au démarrage
  useEffect(() => {
    const token = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch {}
    }
  }, []);

  // Détecte la connexion via Clerk (Google, Microsoft, Apple)
  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn && clerkUser) {
      const userData = {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress || clerkUser.emailAddresses?.[0]?.emailAddress,
        role: clerkUser.publicMetadata?.role || 'user',
        name: clerkUser.fullName || clerkUser.firstName,
      };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    }
  }, [isSignedIn, clerkUser, isLoaded]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register onLogin={handleLogin} />} />
        <Route path="/offres" element={<Offres />} />
        <Route path="/offres/:id" element={<OfferDetail />} />
        <Route path="/sso-callback" element={<AuthenticateWithRedirectCallback />} />
        <Route
          path="/dashboard"
          element={user ? <Dashboard user={user} /> : <Navigate to="/login" />}
        />
        <Route
          path="/admin"
          element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" />}
        />
      </Routes>
    </>
  );
}

function App() {
  return (
    <ClerkProvider publishableKey={clerkPubKey}>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </ClerkProvider>
  );
}

export default App;