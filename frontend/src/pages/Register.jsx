import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignUp } from '@clerk/clerk-react';
import axios from 'axios';
 
const personalities = [
  {
    color: '#FF4D4D',
    gradient: 'linear-gradient(135deg, rgba(255,77,77,0.85), rgba(220,30,30,0.7))',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(255,220,220,0.82) 100%)',
    blobColor1: 'rgba(255,100,100,0.2)',
    blobColor2: 'rgba(255,150,150,0.15)',
    label: '🔴 Rouge — Sortir de sa zone de confort',
    description: 'Tu aimes les défis, tu postules même sans remplir tous les critères. Tu cherches à te dépasser.',
    emoji: '🔴',
    id: 'rouge',
  },
  {
    color: '#FF9800',
    gradient: 'linear-gradient(135deg, rgba(255,152,0,0.85), rgba(230,100,0,0.7))',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(255,240,200,0.82) 100%)',
    blobColor1: 'rgba(255,180,50,0.2)',
    blobColor2: 'rgba(255,200,100,0.15)',
    label: '🟠 Orange — Ambitieux & Créatif',
    description: 'Tu veux un poste où tu peux innover, proposer tes idées et construire quelque chose de nouveau.',
    emoji: '🟠',
    id: 'orange',
  },
  {
    color: '#F7C948',
    gradient: 'linear-gradient(135deg, rgba(247,201,72,0.85), rgba(210,160,0,0.7))',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(255,250,200,0.82) 100%)',
    blobColor1: 'rgba(247,201,72,0.2)',
    blobColor2: 'rgba(255,220,80,0.15)',
    label: '🟡 Jaune — Épanoui & Collaboratif',
    description: "Tu cherches un environnement bienveillant, une équipe soudée et un bon équilibre vie pro / perso.",
    emoji: '🟡',
    id: 'jaune',
  },
  {
    color: '#00C896',
    gradient: 'linear-gradient(135deg, rgba(0,200,150,0.85), rgba(0,150,100,0.7))',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(200,255,235,0.82) 100%)',
    blobColor1: 'rgba(0,200,150,0.2)',
    blobColor2: 'rgba(50,220,170,0.15)',
    label: '🟢 Vert — Stable & Engagé',
    description: "Tu privilégies la sécurité, l'impact social, les missions qui ont du sens sur le long terme.",
    emoji: '🟢',
    id: 'vert',
  },
  {
    color: '#0099CC',
    gradient: 'linear-gradient(135deg, rgba(0,153,204,0.85), rgba(0,100,170,0.7))',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(210,240,255,0.82) 100%)',
    blobColor1: 'rgba(0,150,220,0.2)',
    blobColor2: 'rgba(50,180,255,0.15)',
    label: '🔵 Bleu — Analytique & Expert',
    description: "Tu vises l'excellence technique, tu préfères les rôles où ton expertise est reconnue et approfondie.",
    emoji: '🔵',
    id: 'bleu',
  },
  {
    color: '#9B59B6',
    gradient: 'linear-gradient(135deg, rgba(155,89,182,0.85), rgba(110,50,150,0.7))',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(230,210,255,0.82) 100%)',
    blobColor1: 'rgba(155,89,182,0.2)',
    blobColor2: 'rgba(180,130,220,0.15)',
    label: '🟣 Violet — Visionnaire & Leader',
    description: "Tu cherches à avoir de l'impact, à évoluer vers des postes de responsabilité et à influencer la stratégie.",
    emoji: '🟣',
    id: 'violet',
  },
];



const Register = ({ onLogin }) => {
  const navigate = useNavigate();
  const { signUp } = useSignUp();
  const [step, setStep] = useState('form');
  const [form, setForm] = useState({ email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState(null);
  const [hovered, setHovered] = useState(null);
 
  const activePersonality = selectedPersonality
    ? personalities.find(p => p.id === selectedPersonality)
    : personalities[2];

  const handleSocialSignUp = async (strategy) => {
    try {
      await signUp.authenticateWithRedirect({
        strategy,
        redirectUrl: '/sso-callback',
        redirectUrlComplete: '/',
      });
    } catch (err) {
      setError('Erreur de connexion, réessaie.');
    }
  };
 
  const handleFormSubmit = () => {
    setError('');
    if (form.password !== form.confirm) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }
    if (!form.email || !form.password) {
      setError('Merci de remplir tous les champs');
      return;
    }
    setStep('quiz');
  };
 
  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      await axios.post('http://localhost:3000/auth/register', {
        email: form.email,
        password: form.password,
        personality: selectedPersonality,
      });
      const res = await axios.post('http://localhost:3000/auth/login', {
        email: form.email,
        password: form.password,
      });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('personality', selectedPersonality || 'vert');
      onLogin(res.data.user);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || "Erreur lors de l'inscription");
      setStep('form');
    } finally {
      setLoading(false);
    }
  };
 
  const pal = activePersonality;
 
  return (
    <div style={styles.page}>
      <div style={{ ...styles.blob1, background: `radial-gradient(circle, ${pal.blobColor1}, transparent 70%)` }} />
      <div style={{ ...styles.blob2, background: `radial-gradient(circle, ${pal.blobColor2}, transparent 70%)` }} />
 
      {step === 'form' && (
        <div style={{ ...styles.card, background: pal.bg }}>
          <div style={styles.cardShine} />
          <Logo />
          <h1 style={styles.title}>Créer un compte 🚀</h1>
          <p style={styles.sub}>Rejoignez des milliers de candidats</p>
 
          {error && <div style={styles.error}>{error}</div>}

          <div id="clerk-captcha" />

            {/* Boutons sociaux */}
            <div  style={styles.socialBtns} >
                <button style={styles.googleBtn} onClick={() => handleSocialSignUp('oauth_google')}>
                <img src="https://www.google.com/favicon.ico" width="18" height="18" alt="Google" />
                Google
                </button>
                <button style={styles.microsoftBtn} onClick={() => handleSocialSignUp('oauth_microsoft')}>
                <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" width="18" height="18" alt="Microsoft" />
                Microsoft
                </button>
                <button style={styles.appleBtn} onClick={() => handleSocialSignUp('oauth_apple')} >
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
    
            <div  style={styles.field} >
                <label style={styles.label}>📧 Email</label>
                <input style={styles.input} type="email" placeholder="vous@exemple.com"
                value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
            <div style={styles.field} >
                <label style={styles.label}>🔒 Mot de passe</label>
                <input style={styles.input} type="password" placeholder="8 caractères minimum"
                value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
            <div  style={styles.field} >
                <label style={styles.label}>🔒 Confirmer</label>
                <input style={styles.input} type="password" placeholder="••••••••"
                value={form.confirm} onChange={e => setForm({ ...form, confirm: e.target.value })}
                onKeyDown={e => e.key === 'Enter' && handleFormSubmit()} />
            </div>
    
            <button style={styles.btn} onClick={handleFormSubmit}>
                <div  style={styles.btnShine}  />
                ✨ Continuer
            </button>
    
            <p style={styles.footer}>
                Déjà un compte ?{' '}
                <Link to="/login" style={styles.link}>Se connecter</Link>
            </p>
            </div>
        )}
        
 
      {step === 'quiz' && (
        <div style={styles.quizCard}>
          <div style={styles.cardShine} />
          <Logo />
 
          <div style={styles.quizHeader}>
            <h1 style={styles.quizTitle}>Quelle est ta couleur ? 🎨</h1>
            <p style={styles.quizSub}>Choisis la couleur qui te correspond le mieux. Elle personnalisera ton expérience JobAero.</p>
          </div>
 
          <div style={styles.colorsGrid}>
            {personalities.map((p) => (
              <button
                key={p.id}
                style={{
                  ...styles.colorBtn,
                  background: p.gradient,
                  boxShadow: selectedPersonality === p.id
                    ? `0 0 0 3px white, 0 0 0 5px ${p.color}, 0 8px 24px ${p.color}44`
                    : hovered === p.id
                      ? `0 8px 20px ${p.color}55`
                      : '0 4px 12px rgba(0,0,0,0.15)',
                  transform: selectedPersonality === p.id ? 'scale(1.12)' : hovered === p.id ? 'scale(1.07)' : 'scale(1)',
                }}
                onClick={() => setSelectedPersonality(p.id)}
                onMouseEnter={() => setHovered(p.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <span style={styles.colorEmoji}>{p.emoji}</span>
              </button>
            ))}
          </div>
 
          {selectedPersonality && (() => {
            const sel = personalities.find(p => p.id === selectedPersonality);
            return (
              <div style={{ ...styles.personalityCard, borderColor: sel.color + '55', background: `linear-gradient(135deg, ${sel.color}11, ${sel.color}06)` }}>
                <p style={{ ...styles.personalityLabel, color: sel.color }}>{sel.label}</p>
                <p style={styles.personalityDesc}>{sel.description}</p>
              </div>
            );
          })()}
 
          {!selectedPersonality && (
            <div style={styles.pickHint}>
              👆 Clique sur une couleur pour découvrir ton profil
            </div>
          )}
 
          <div style={styles.quizActions}>
            <button style={styles.backBtn} onClick={() => setStep('form')}>
              ← Retour
            </button>
            <button
              style={{
                ...styles.btn,
                flex: 1,
                opacity: selectedPersonality ? 1 : 0.5,
                cursor: selectedPersonality ? 'pointer' : 'not-allowed',
                background: selectedPersonality
                  ? personalities.find(p => p.id === selectedPersonality)?.gradient
                  : styles.btn.background,
              }}
              onClick={selectedPersonality ? handleFinalSubmit : undefined}
              disabled={loading}
            >
              <div style={styles.btnShine} />
              {loading ? '⏳ Création...' : '🚀 Créer mon compte'}
            </button>
          </div>
 
          <p style={styles.footer}>
            Tu pourras changer ta couleur dans tes paramètres
          </p>
        </div>
      )}
    </div>
  );
};
 
const Logo = () => (
  <div style={styles.logo}>
    <div style={styles.logoIcon}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <circle cx="12" cy="12" r="9" fill="url(#lg2)" />
        <path d="M8 12l3 3 5-5" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <defs>
          <linearGradient id="lg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7FFFFF" />
            <stop offset="100%" stopColor="#0099CC" />
          </linearGradient>
        </defs>
      </svg>
    </div>
    <span style={styles.logoText}>JobAero</span>
  </div>
);
 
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
    position: 'fixed', top: '10%', right: '10%',
    width: 350, height: 350, borderRadius: '50%',
    filter: 'blur(50px)', pointerEvents: 'none',
    transition: 'background 0.6s ease',
  },
  blob2: {
    position: 'fixed', bottom: '10%', left: '10%',
    width: 280, height: 280, borderRadius: '50%',
    filter: 'blur(40px)', pointerEvents: 'none',
    transition: 'background 0.6s ease',
  },
  card: {
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.95)',
    borderRadius: 28,
    padding: '44px',
    width: '100%',
    maxWidth: 420,
    boxShadow: '0 16px 60px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.9)',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
    transition: 'background 0.6s ease',
  },
  quizCard: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.92) 0%, rgba(230,245,255,0.88) 100%)',
    backdropFilter: 'blur(28px)',
    WebkitBackdropFilter: 'blur(28px)',
    border: '1px solid rgba(255,255,255,0.95)',
    borderRadius: 28,
    padding: '40px 44px',
    width: '100%',
    maxWidth: 480,
    boxShadow: '0 16px 60px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.9)',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
    position: 'relative',
    overflow: 'hidden',
    zIndex: 1,
  },
  cardShine: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '40%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none', borderRadius: '28px 28px 0 0',
  },
  logo: { display: 'flex', alignItems: 'center', gap: 10 },
  logoIcon: {
    width: 40, height: 40, borderRadius: 12,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(180,235,255,0.8))',
    border: '1px solid rgba(255,255,255,0.9)',
    boxShadow: '0 2px 8px rgba(0,150,220,0.2)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'Varela Round, sans-serif',
    fontSize: 22, color: '#1a5a7a',
    textShadow: '0 1px 2px rgba(255,255,255,0.8)',
  },
  title: {
    fontSize: 30, fontWeight: 900, color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 1px 3px rgba(255,255,255,0.8)',
  },
  sub: { fontSize: 14, color: '#5aaa90', fontWeight: 600, marginTop: -12 },
  error: {
    background: 'linear-gradient(135deg, rgba(255,200,200,0.6), rgba(255,180,180,0.4))',
    border: '1px solid rgba(255,150,150,0.4)',
    borderRadius: 12, padding: '12px 16px',
    fontSize: 13, fontWeight: 700, color: '#aa2222',
    backdropFilter: 'blur(8px)',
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
  field: { display: 'flex', flexDirection: 'column', gap: 8 },
  label: { fontSize: 13, fontWeight: 800, color: '#2a8a6a' },
  input: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.7), rgba(220,255,240,0.55))',
    border: '1px solid rgba(255,255,255,0.85)',
    borderRadius: 14, padding: '13px 16px',
    fontSize: 14, color: '#1a3a4a', fontWeight: 600,
    boxShadow: '0 2px 8px rgba(0,200,150,0.07), inset 0 1px 0 rgba(255,255,255,0.7)',
    fontFamily: 'Nunito, sans-serif',
    backdropFilter: 'blur(8px)',
    outline: 'none',
  },
  btn: {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(100,255,200,0.45) 40%, rgba(0,200,150,0.55) 100%)',
    border: '1px solid rgba(255,255,255,0.85)',
    borderBottom: '2px solid rgba(0,150,100,0.35)',
    borderRadius: 14, padding: '14px',
    fontSize: 15, fontWeight: 800, color: '#1a5a4a',
    cursor: 'pointer', marginTop: 4,
    boxShadow: '0 4px 16px rgba(0,200,150,0.18), inset 0 1px 0 rgba(255,255,255,0.85)',
    fontFamily: 'Nunito, sans-serif',
    position: 'relative', overflow: 'hidden',
    backdropFilter: 'blur(10px)',
    transition: 'all 0.3s ease',
  },
  btnShine: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '50%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none', borderRadius: '14px 14px 0 0',
  },
  footer: { textAlign: 'center', fontSize: 13, color: '#7aaa99', fontWeight: 600 },
  link: { color: '#00AA77', fontWeight: 800 },
  quizHeader: { display: 'flex', flexDirection: 'column', gap: 8 },
  quizTitle: {
    fontSize: 26, fontWeight: 900, color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 1px 3px rgba(255,255,255,0.8)',
    margin: 0,
  },
  quizSub: {
    fontSize: 14, color: '#5a7a8a', fontWeight: 600, lineHeight: 1.5,
  },
  colorsGrid: {
    display: 'flex',
    gap: 14,
    flexWrap: 'wrap',
    justifyContent: 'center',
    padding: '8px 0',
  },
  colorBtn: {
    width: 56, height: 56, borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.9)',
    cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 22,
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
    backdropFilter: 'blur(4px)',
  },
  colorEmoji: { fontSize: 24, lineHeight: 1 },
  personalityCard: {
    borderRadius: 16, padding: '16px 20px',
    border: '1.5px solid',
    display: 'flex', flexDirection: 'column', gap: 6,
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    transition: 'all 0.3s ease',
  },
  personalityLabel: {
    fontSize: 15, fontWeight: 800,
    fontFamily: 'Varela Round, sans-serif',
    margin: 0,
  },
  personalityDesc: {
    fontSize: 13, color: '#4a6a7a', fontWeight: 500, lineHeight: 1.6, margin: 0,
  },
  pickHint: {
    textAlign: 'center', fontSize: 13, color: '#8aaabb', fontWeight: 600, padding: '8px 0',
  },
  quizActions: {
    display: 'flex', gap: 12, marginTop: 4,
  },
  backBtn: {
    background: 'rgba(255,255,255,0.5)',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: 14, padding: '14px 20px',
    fontSize: 14, fontWeight: 700, color: '#4a7a8a',
    cursor: 'pointer',
    boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.8)',
    backdropFilter: 'blur(8px)',
  },
};
 
export default Register;