import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ClerkProvider, AuthenticateWithRedirectCallback, useClerk, useUser, useAuth } from '@clerk/clerk-react';
import './index.css';

import Navbar from './components/Navbar';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Offres from './pages/Offres';
import OfferDetail from './pages/OfferDetail';
import Admin from './pages/Admin';
import Quiz from './pages/Quiz'
import Chat from './pages/Chat'
import MapView from './pages/MapView'
import Profile from './pages/Profile';
import CVBot from './pages/CVBot';
import ColorsGuide from './pages/ColorsGuide';

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

function AppInner() {
  const { signOut } = useClerk();
  const { user: clerkUser, isSignedIn, isLoaded } = useUser();
  const { getToken } = useAuth();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      try { 
        setUser(JSON.parse(savedUser)); 
      } catch {}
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

      const refreshToken = async () => {
        const token = await getToken();
        if (token) localStorage.setItem('token', token);
      };
      refreshToken();
      const interval = setInterval(refreshToken, 50 * 60 * 1000);
      return () => clearInterval(interval);
    } else if (isLoaded && !isSignedIn) {
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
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

  if (!isLoaded) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-gray-100">
        <p className="text-lg font-semibold text-gray-600"></p>
      </div>
    );
  }

  return (
    <>
      <Navbar user={user} onLogout={handleLogout} />
      <Routes>
        <Route path="/" element={<Home />} />
        

        <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />} />
        <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register onLogin={handleLogin} />} />
        
        <Route path="/dashboard" element={user ? <Dashboard user={user} /> : <Navigate to="/login" replace />} />
        
        <Route path="/offres" element={<Offres />} />
        <Route path="/offres/:id" element={<OfferDetail />} />
        <Route path="/sso-callback" element={<AuthenticateWithRedirectCallback />} />

        <Route path="/profil" element={user ? <Profile /> : <Navigate to="/login" replace />} />
        

        <Route path="/admin" element={user?.role === 'admin' ? <Admin /> : <Navigate to="/" replace />} />
        
        <Route path="/quiz" element={<Quiz onLogin={handleLogin} />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/carte" element={<MapView />} />
        <Route path="/cv-bot" element={<CVBot />} />
        <Route path="/couleurs" element={<ColorsGuide />} />

        <Route path="*" element={<Navigate to="/" replace />} />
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