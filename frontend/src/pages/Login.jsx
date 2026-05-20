import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignIn } from '@clerk/clerk-react';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const { signIn, isLoaded } = useSignIn();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleGoogleSignIn = async () => {
    if (!isLoaded || !signIn) return;
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_google',
        redirectUrl: 'http://localhost:8080/sso-callback',
        redirectUrlComplete: 'http://localhost:8080/',
      });
    } catch (err) {
      console.error('Clerk error:', err);
      setError('Erreur : ' + (err.message || 'réessaie'));
    }
  };

  const handleMicrosoftSignIn = async () => {
    if (!isLoaded || !signIn) return;
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_microsoft',
        redirectUrl: 'http://localhost:8080/sso-callback',
        redirectUrlComplete: 'http://localhost:8080/',
      });
    } catch (err) {
      console.error('Clerk error:', err);
      setError('Erreur : ' + (err.message || 'réessaie'));
    }
  };

  const handleAppleSignIn = async () => {
    if (!isLoaded || !signIn) return;
    try {
      await signIn.authenticateWithRedirect({
        strategy: 'oauth_apple',
        redirectUrl: 'http://localhost:8080/sso-callback',
        redirectUrlComplete: 'http://localhost:8080/',
      });
    } catch (err) {
      console.error('Clerk error:', err);
      setError('Erreur : ' + (err.message || 'réessaie'));
    }
  };

  const handleSubmit = async () => {
    if (!isLoaded || !signIn) return;
    setError('');
    setLoading(true);
    try {
      const result = await signIn.create({
        identifier: form.email,
        password: form.password,
      });
      if (result.status === 'complete') {
        navigate('/');
      }
    } catch (err) {
      setError(err.errors?.[0]?.longMessage || err.errors?.[0]?.message || 'Identifiants incorrects');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.card}>
        <div style={styles.cardShine} />

        <div style={styles.logo}>
          <div style={styles.logoIcon}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="9" fill="url(#lg1)" />
              <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <defs>
                <linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#7FFFFF"/>
                  <stop offset="100%" stopColor="#0099CC"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <span style={styles.logoText}>JobAero</span>
        </div>

        <h1 style={styles.title}>Bon retour ! 👋</h1>
        <p style={styles.sub}>Connectez-vous à votre compte</p>

        {error && <div style={styles.error}>{error}</div>}

        {/* Boutons sociaux */}
        <div style={styles.socialBtns}>
          <button style={styles.googleBtn} onClick={handleGoogleSignIn}>
            <img src="https://www.google.com/favicon.ico" width="18" height="18" alt="Google" />
            Google
          </button>
          <button style={styles.microsoftBtn} onClick={handleMicrosoftSignIn}>
            <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" width="18" height="18" alt="Microsoft" />
            Microsoft
          </button>
          <button style={styles.appleBtn} onClick={handleAppleSignIn}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
            </svg>
            Apple
          </button>
        </div>

        <div style={styles.separator}>
          <div style={styles.separatorLine} />
          <span style={styles.separatorText}>ou</span>
          <div style={styles.separatorLine} />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>📧 Email</label>
          <input
            style={styles.input}
            type="email"
            placeholder="vous@exemple.com"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
          />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>🔒 Mot de passe</label>
          <input
            style={styles.input}
            type="password"
            placeholder="••••••••"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          />
        </div>

        <button style={styles.btn} onClick={handleSubmit} disabled={loading}>
          <div style={styles.btnShine} />
          {loading ? '⏳ Connexion...' : '✨ Se connecter'}
        </button>

        <p style={styles.footer}>
          Pas de compte ?{' '}
          <Link to="/register" style={styles.link}>S'inscrire</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    position: 'relative',
  },
  blob1: {
    position: 'fixed',
    top: '10%',
    left: '10%',
    width: 300,
    height: 300,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(100,220,255,0.2), transparent 70%)',
    filter: 'blur(40px)',
    pointerEvents: 'none',
  },
  blob2: {
    position: 'fixed',
    bottom: '10%',
    right: '10%',
    width: 250,
    height: 250,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(100,255,180,0.15), transparent 70%)',
    filter: 'blur(35px)',
    pointerEvents: 'none',
  },
  card: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(210,245,255,0.82) 100%)',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.95)',
    borderRadius: 28,
    padding: '44px',
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 16px 60px rgba(0,150,220,0.15), inset 0 1px 0 rgba(255,255,255,0.9)',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
  },
  cardShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '40%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none',
    borderRadius: '28px 28px 0 0',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(180,235,255,0.8))',
    border: '1px solid rgba(255,255,255,0.9)',
    boxShadow: '0 2px 8px rgba(0,150,220,0.2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'Varela Round, sans-serif',
    fontSize: 22,
    color: '#1a5a7a',
    textShadow: '0 1px 2px rgba(255,255,255,0.8)',
  },
  title: {
    fontSize: 26,
    fontWeight: 900,
    color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 1px 3px rgba(255,255,255,0.8)',
  },
  sub: {
    fontSize: 14,
    color: '#5a9ab5',
    fontWeight: 600,
    marginTop: -12,
  },
  error: {
    background: 'linear-gradient(135deg, rgba(255,200,200,0.7), rgba(255,180,180,0.5))',
    border: '1px solid rgba(255,150,150,0.5)',
    borderRadius: 12,
    padding: '12px 16px',
    fontSize: 13,
    fontWeight: 700,
    color: '#aa2222',
  },
  socialBtns: {
    display: 'flex',
    gap: 10,
  },
  googleBtn: {
    flex: 1,
    background: 'linear-gradient(160deg, rgba(255,255,255,0.9), rgba(240,245,255,0.85))',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 14,
    padding: '12px 8px',
    fontSize: 13,
    fontWeight: 700,
    color: '#1a3a4a',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    boxShadow: '0 2px 12px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.9)',
    fontFamily: 'Nunito, sans-serif',
    transition: 'all 0.2s ease',
  },
  microsoftBtn: {
    flex: 1,
    background: 'linear-gradient(160deg, rgba(0,120,212,0.15), rgba(0,120,212,0.08))',
    border: '1px solid rgba(0,120,212,0.3)',
    borderRadius: 14,
    padding: '12px 8px',
    fontSize: 13,
    fontWeight: 700,
    color: '#0078D4',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    boxShadow: '0 2px 12px rgba(0,120,212,0.1)',
    fontFamily: 'Nunito, sans-serif',
    transition: 'all 0.2s ease',
  },
  appleBtn: {
    flex: 1,
    background: 'linear-gradient(160deg, rgba(0,0,0,0.85), rgba(30,30,30,0.9))',
    border: '1px solid rgba(255,255,255,0.2)',
    borderRadius: 14,
    padding: '12px 8px',
    fontSize: 13,
    fontWeight: 700,
    color: 'white',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
    fontFamily: 'Nunito, sans-serif',
    transition: 'all 0.2s ease',
  },
  separator: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    background: 'rgba(180,220,240,0.4)',
  },
  separatorText: {
    fontSize: 12,
    color: '#8aaabb',
    fontWeight: 700,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: 800,
    color: '#2a6a8a',
  },
  input: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.85), rgba(220,245,255,0.7))',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 14,
    padding: '13px 16px',
    fontSize: 14,
    color: '#1a3a4a',
    fontWeight: 600,
    boxShadow: '0 2px 8px rgba(0,150,220,0.08), inset 0 1px 0 rgba(255,255,255,0.8)',
    fontFamily: 'Nunito, sans-serif',
  },
  btn: {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(100,210,255,0.5) 40%, rgba(0,170,220,0.7) 100%)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderBottom: '2px solid rgba(0,120,180,0.4)',
    borderRadius: 14,
    padding: '14px',
    fontSize: 15,
    fontWeight: 800,
    color: '#1a5a7a',
    cursor: 'pointer',
    marginTop: 4,
    boxShadow: '0 4px 16px rgba(0,150,220,0.25), inset 0 1px 0 rgba(255,255,255,0.9)',
    fontFamily: 'Nunito, sans-serif',
    position: 'relative',
    overflow: 'hidden',
  },
  btnShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none',
    borderRadius: '14px 14px 0 0',
  },
  footer: {
    textAlign: 'center',
    fontSize: 13,
    color: '#7aaabb',
    fontWeight: 600,
  },
  link: {
    color: '#0099CC',
    fontWeight: 800,
  },
};

export default Login;