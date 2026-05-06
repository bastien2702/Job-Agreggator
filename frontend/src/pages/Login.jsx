import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Login = ({ onLogin }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await axios.post('http://localhost:3000/auth/login', form);
      localStorage.setItem('token', res.data.token);
      onLogin(res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Bulles décoratives */}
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