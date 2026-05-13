import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSignUp } from '@clerk/clerk-react';
import axios from 'axios';

const personalities = [
  {
    color: '#FF4D4D',
    gradient: 'linear-gradient(135deg, #FF4D4D, #DC1E1E)',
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
    gradient: 'linear-gradient(135deg, #FF9800, #E66400)',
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
    gradient: 'linear-gradient(135deg, #F7C948, #D2A000)',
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
    gradient: 'linear-gradient(135deg, #00C896, #009664)',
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
    gradient: 'linear-gradient(135deg, #0099CC, #0064AA)',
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
    gradient: 'linear-gradient(135deg, #9B59B6, #6E3296)',
    bg: 'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(230,210,255,0.82) 100%)',
    blobColor1: 'rgba(155,89,182,0.2)',
    blobColor2: 'rgba(180,130,220,0.15)',
    label: '🟣 Violet — Visionnaire & Leader',
    description: "Tu cherches à avoir de l'impact, à évoluer vers des postes de responsabilité et à influencer la stratégie.",
    emoji: '🟣',
    id: 'violet',
  },
];

const Register = () => {
  const navigate = useNavigate();
  const { signUp, isLoaded } = useSignUp();
  const [step, setStep] = useState('form');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedPersonality, setSelectedPersonality] = useState(null);

  const activePersonality = selectedPersonality
    ? personalities.find(p => p.id === selectedPersonality)
    : personalities[2]; // Jaune par défaut

  const handleSocialSignUp = async (strategy) => {
  if (!isLoaded) return;
  try {
    // ✅ Si déjà connecté, on déconnecte d'abord
    if (signUp.status === 'complete' || signUp.createdSessionId) {
      await signUp.reload();
    }

    await signUp.authenticateWithRedirect({
      strategy,
      redirectUrl: '/sso-callback',
      redirectUrlComplete: '/',
    });
  } catch (err) {
    console.error(err);
    setError('Erreur de connexion, réessaie.');
  }
};

  const handleFinalSubmit = async () => {
    setLoading(true);
    try {
      // Simulation d'appel API pour l'exemple
      await axios.post('http://localhost:3000/auth/update-personality', {
        personality: selectedPersonality,
      });
      localStorage.setItem('personality', selectedPersonality);
      navigate('/');
    } catch (err) {
      setError("Erreur lors de l'enregistrement du profil");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      {/* Blobs d'ambiance */}
      <div style={{ ...styles.blob1, background: `radial-gradient(circle, ${activePersonality.blobColor1}, transparent 70%)` }} />
      <div style={{ ...styles.blob2, background: `radial-gradient(circle, ${activePersonality.blobColor2}, transparent 70%)` }} />

      {step === 'form' ? (
        <div style={{ ...styles.card, background: activePersonality.bg }}>
          <div style={styles.cardShine} />
          <h1 style={styles.title}>Rejoindre JobAero 🚀</h1>
          <p style={styles.sub}>Crée ton compte en un clic pour commencer</p>

          {error && <div style={styles.error}>{error}</div>}

          <div style={styles.socialBtnsVertical}>
            <button style={styles.googleBtn} onClick={() => handleSocialSignUp('oauth_google')}>
              <img src="https://www.google.com/favicon.ico" width="18" height="18" alt="G" />
              Continuer avec Google
            </button>
            <button style={styles.microsoftBtn} onClick={() => handleSocialSignUp('oauth_microsoft')}>
              <img src="https://upload.wikimedia.org/wikipedia/commons/4/44/Microsoft_logo.svg" width="18" height="18" alt="M" />
              Continuer avec Microsoft
            </button>
            <button style={styles.appleBtn} onClick={() => handleSocialSignUp('oauth_apple')}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="white">
                <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"/>
              </svg>
              Continuer avec Apple
            </button>
          </div>

          <button style={styles.btn} onClick={() => setStep('quiz')}>
             🎯 Passer au Quiz de personnalité
          </button>

          <p style={styles.footer}>
            Déjà inscrit ? <Link to="/login" style={styles.link}>Se connecter</Link>
          </p>
        </div>
      ) : (
        /* --- SECTION QUIZ --- */
        <div style={styles.quizCard}>
          <div style={styles.quizHeader}>
            <h2 style={styles.quizTitle}>Quelle est ta couleur ? 🎨</h2>
            <p style={styles.quizSub}>Choisis la philosophie qui te correspond le mieux pour personnaliser ton expérience.</p>
          </div>

          <div style={styles.colorsGrid}>
            {personalities.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPersonality(p.id)}
                style={{
                  ...styles.colorBtn,
                  background: p.gradient,
                  transform: selectedPersonality === p.id ? 'scale(1.15)' : 'scale(1)',
                  boxShadow: selectedPersonality === p.id ? `0 0 20px ${p.color}66` : 'none',
                  border: selectedPersonality === p.id ? '3px solid white' : '2px solid transparent'
                }}
              >
                <span style={styles.colorEmoji}>{p.emoji}</span>
              </button>
            ))}
          </div>

          <div style={{ 
            ...styles.personalityCard, 
            borderColor: activePersonality.color + '44',
            background: activePersonality.color + '08'
          }}>
            <h3 style={{ ...styles.personalityLabel, color: activePersonality.color }}>{activePersonality.label}</h3>
            <p style={styles.personalityDesc}>{activePersonality.description}</p>
          </div>

          <div style={styles.quizActions}>
            <button style={styles.backBtn} onClick={() => setStep('form')}>←</button>
            <button
              style={{
                ...styles.btn,
                flex: 1,
                background: selectedPersonality ? activePersonality.gradient : '#e0e0e0',
                color: selectedPersonality ? 'white' : '#999',
                border: 'none'
              }}
              onClick={handleFinalSubmit}
              disabled={!selectedPersonality || loading}
            >
              {loading ? '⏳ Enregistrement...' : '🚀 Terminer mon profil'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  page: {
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: 24, position: 'relative', backgroundColor: '#f8fafc', overflow: 'hidden',
  },
  blob1: {
    position: 'fixed', top: '5%', right: '5%', width: 400, height: 400,
    borderRadius: '50%', filter: 'blur(60px)', zIndex: 0, transition: 'all 0.8s ease',
  },
  blob2: {
    position: 'fixed', bottom: '5%', left: '5%', width: 350, height: 350,
    borderRadius: '50%', filter: 'blur(60px)', zIndex: 0, transition: 'all 0.8s ease',
  },
  card: {
    backdropFilter: 'blur(20px)', borderRadius: 32, padding: 40, width: '100%', maxWidth: 420,
    boxShadow: '0 20px 50px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', gap: 20,
    position: 'relative', zIndex: 1, border: '1px solid rgba(255,255,255,0.7)',
  },
  quizCard: {
    background: 'rgba(255,255,255,0.9)', backdropFilter: 'blur(20px)', borderRadius: 32,
    padding: 40, width: '100%', maxWidth: 480, boxShadow: '0 20px 50px rgba(0,0,0,0.1)',
    display: 'flex', flexDirection: 'column', gap: 24, position: 'relative', zIndex: 1,
  },
  title: { fontSize: 28, fontWeight: 800, color: '#0f172a', margin: 0, textAlign: 'center' },
  sub: { fontSize: 15, color: '#64748b', textAlign: 'center', marginTop: -10, marginBottom: 10 },
  socialBtnsVertical: { display: 'flex', flexDirection: 'column', gap: 12 },
  googleBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14,
    borderRadius: 16, border: '1px solid #e2e8f0', background: 'white', fontWeight: 600,
    cursor: 'pointer', transition: 'all 0.2s'
  },
  microsoftBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14,
    borderRadius: 16, border: '1px solid #e2e8f0', background: '#f8fafc', color: '#0078D4',
    fontWeight: 600, cursor: 'pointer'
  },
  appleBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 14,
    borderRadius: 16, border: 'none', background: '#000', color: 'white',
    fontWeight: 600, cursor: 'pointer'
  },
  btn: {
    padding: 16, borderRadius: 16, border: 'none', fontWeight: 700, fontSize: 15,
    cursor: 'pointer', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', transition: 'all 0.3s'
  },
  colorsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 15, margin: '10px 0' },
  colorBtn: {
    height: 60, borderRadius: 18, border: 'none', cursor: 'pointer',
    display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s'
  },
  colorEmoji: { fontSize: 24 },
  personalityCard: { padding: 20, borderRadius: 20, border: '1px solid', transition: 'all 0.3s' },
  personalityLabel: { margin: '0 0 8px 0', fontSize: 16, fontWeight: 800 },
  personalityDesc: { margin: 0, fontSize: 14, color: '#475569', lineHeight: 1.5 },
  quizActions: { display: 'flex', gap: 12 },
  backBtn: { width: 60, borderRadius: 16, border: '1px solid #e2e8f0', background: 'white', cursor: 'pointer' },
  footer: { textAlign: 'center', fontSize: 14, color: '#64748b' },
  link: { color: '#00C896', fontWeight: 700, textDecoration: 'none' },
  error: { padding: 12, borderRadius: 12, background: '#fee2e2', color: '#dc2626', fontSize: 14, fontWeight: 600 }
};

export default Register;