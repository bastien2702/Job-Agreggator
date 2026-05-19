import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, AuthenticateWithRedirectCallback, useClerk, useUser } from '@clerk/clerk-react';
import './index.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Offres from './pages/Offres';
import OfferDetail from './pages/OfferDetail';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Quiz from './pages/Quiz'
import Chat from './pages/Chat'
import MapView from './pages/MapView'

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

function AppInner() {
  const { signOut } = useClerk();
  const { user: clerkUser, isSignedIn, isLoaded } = useUser();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try { setUser(JSON.parse(savedUser)); } catch {}
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    if (isSignedIn && clerkUser) {
      const userData = {
        id: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress,
        role: clerkUser.publicMetadata?.role || 'user',
        name: clerkUser.fullName || clerkUser.firstName,
      };
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
    } else if (isLoaded && !isSignedIn) {
      const token = localStorage.getItem('token');
      if (!token) {
        setUser(null);
        localStorage.removeItem('user');
      }
    }
  }, [isSignedIn, clerkUser, isLoaded]);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = async () => {
    await signOut();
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
        <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" />} />
        <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" />} />
        <Route path="/quiz" element={<Quiz onLogin={handleLogin} />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/carte" element={<MapView />} />
      </Routes>
    </>
  );
}

function App() {
  return (
    <ClerkProvider publishableKey={clerkPubKey}>
      <BrowserRouter>
        <AppInner />
      </BrowserRouter>
    </ClerkProvider>
  );
}

export default App;