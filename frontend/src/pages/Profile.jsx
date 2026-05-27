import React, { useState, useEffect } from 'react';
import { UserProfile, useAuth } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const PERSONALITIES = [
  { id: 'rouge',  color: '#FF4D4D', emoji: '🔴', label: 'Rouge — Sortir de sa zone de confort', category: 'DevOps & Cloud' },
  { id: 'orange', color: '#FF9800', emoji: '🟠', label: 'Orange — Ambitieux & Créatif',          category: 'Web Engineering' },
  { id: 'jaune',  color: '#F7C948', emoji: '🟡', label: 'Jaune — Épanoui & Collaboratif',         category: 'UI/UX & Frontend' },
  { id: 'vert',   color: '#00C896', emoji: '🟢', label: 'Vert — Stable & Engagé',                 category: 'Opérations Aéro' },
  { id: 'bleu',   color: '#0099CC', emoji: '🔵', label: 'Bleu — Analytique & Expert',             category: 'Data Science / IA' },
  { id: 'violet', color: '#9B59B6', emoji: '🟣', label: 'Violet — Visionnaire & Leader',          category: 'Opérations Aéro' },
];

const CATEGORY_COLORS = {
  'Opérations Aéro':  '#00AADD',
  'Data Science / IA': '#8A4FFF',
  'UI/UX & Frontend':  '#00C896',
  'Web Engineering':   '#FFB800',
  'DevOps & Cloud':    '#FF6B6B',
};

function Profile() {
  const { getToken } = useAuth();
  const navigate = useNavigate();
  const [personality, setPersonality] = useState(localStorage.getItem('personality') || 'vert');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [hovered, setHovered] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loadingApps, setLoadingApps] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = await getToken();
        const res = await axios.get('/api/users/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.data.user?.personality) {
          setPersonality(res.data.user.personality);
          localStorage.setItem('personality', res.data.user.personality);
        }
      } catch {}
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoadingApps(true);
      try {
        const token = await getToken();
        const res = await axios.get('/api/applications/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        setApplications(res.data.applications || []);
      } catch {
        setApplications([]);
      } finally {
        setLoadingApps(false);
      }
    };
    fetchApplications();
  }, []);

  const handleSave = async (newId) => {
    setPersonality(newId);
    setSaving(true);
    setSaved(false);
    try {
      const token = await getToken();
      await axios.patch(
        '/api/users/personality',
        { personality: newId },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      localStorage.setItem('personality', newId);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const current = PERSONALITIES.find(p => p.id === personality) || PERSONALITIES[3];

  return (
    <div style={styles.pageWrapper}>
      <div style={styles.blob1} />
      <div style={styles.blob2} />

      <div style={styles.headerSection}>
        <h1 style={styles.title}>Paramètres du Compte</h1>
        <p style={styles.subtitle}>Gérez vos informations personnelles et votre profil de recherche.</p>
      </div>

      {/* Personality Card */}
      <div style={styles.personalityCard}>
        <div style={styles.personalityHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Ma couleur de profil</h2>
            <p style={styles.sectionSub}>
              Ta couleur filtre automatiquement les offres correspondant à ton profil.
            </p>
          </div>
          {saved && (
            <span style={styles.savedBadge}>✓ Sauvegardé</span>
          )}
        </div>

        <div style={styles.colorsRow}>
          {PERSONALITIES.map(p => (
            <button
              key={p.id}
              title={p.label}
              style={{
                ...styles.colorDot,
                background: p.color,
                boxShadow: personality === p.id
                  ? `0 0 0 3px white, 0 0 0 5px ${p.color}`
                  : hovered === p.id
                    ? `0 4px 14px ${p.color}88`
                    : '0 2px 8px rgba(0,0,0,0.15)',
                transform: personality === p.id ? 'scale(1.18)' : hovered === p.id ? 'scale(1.08)' : 'scale(1)',
                cursor: saving ? 'not-allowed' : 'pointer',
                opacity: saving ? 0.7 : 1,
              }}
              onClick={() => !saving && handleSave(p.id)}
              onMouseEnter={() => setHovered(p.id)}
              onMouseLeave={() => setHovered(null)}
            >
              <span style={styles.colorEmoji}>{p.emoji}</span>
            </button>
          ))}
        </div>

        <div style={{
          ...styles.currentPersonality,
          borderColor: current.color + '55',
          background: current.color + '0f',
        }}>
          <span style={{ ...styles.currentLabel, color: current.color }}>
            {current.label}
          </span>
          <span style={styles.currentCat}>
            → Offres recommandées : <strong>{current.category}</strong>
          </span>
          {saving && <span style={styles.savingText}>Sauvegarde...</span>}
        </div>
      </div>

      {/* Candidatures */}
      <div style={styles.personalityCard}>
        <div style={styles.personalityHeader}>
          <div>
            <h2 style={styles.sectionTitle}>Mes candidatures</h2>
            <p style={styles.sectionSub}>
              Les offres auxquelles tu as postulé.
            </p>
          </div>
          {!loadingApps && (
            <span style={{ ...styles.savedBadge, background: 'linear-gradient(135deg, #00AADD, #0088cc)' }}>
              {applications.length} offre{applications.length > 1 ? 's' : ''}
            </span>
          )}
        </div>

        {loadingApps ? (
          <p style={{ color: '#8aaabb', fontSize: 14 }}>Chargement...</p>
        ) : applications.length === 0 ? (
          <p style={{ color: '#8aaabb', fontSize: 14 }}>
            Aucune candidature pour l'instant. <span
              style={{ color: '#00AADD', cursor: 'pointer', fontWeight: 700 }}
              onClick={() => navigate('/offres')}
            >Parcourir les offres →</span>
          </p>
        ) : (
          <div style={styles.appList}>
            {applications.map(app => {
              const catColor = CATEGORY_COLORS[app.ai_category] || '#00AADD';
              return (
                <div
                  key={app.application_id}
                  style={{ ...styles.appItem, borderLeft: `3px solid ${catColor}` }}
                  onClick={() => navigate(`/offres/${app.id}`)}
                >
                  <div style={styles.appTop}>
                    <span style={{ ...styles.appCat, color: catColor, background: `${catColor}15` }}>
                      {app.ai_category || 'N/A'}
                    </span>
                    <span style={styles.appDate}>
                      {new Date(app.applied_at).toLocaleDateString('fr-FR')}
                    </span>
                  </div>
                  <p style={styles.appTitle}>{app.title}</p>
                  <p style={styles.appCompany}>{app.company} • {app.location}</p>
                  {app.contract_type && (
                    <span style={styles.appContract}>{app.contract_type}</span>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Clerk UserProfile */}
      <div style={styles.profileContainer}>
        <UserProfile
          routing="hash"
          appearance={{
            elements: {
              card: {
                boxShadow: '0 20px 40px rgba(0,0,0,0.05)',
                border: '1px solid #f0f0f0',
                borderRadius: '24px',
              },
              navbar: { borderRight: '1px solid #f0f0f0' },
              headerTitle: { color: '#1a5a7a' },
              headerSubtitle: { color: '#5a9ab5' },
            },
          }}
        />
      </div>
    </div>
  );
}

const styles = {
  pageWrapper: {
    minHeight: 'calc(100vh - 75px)',
    background: '#f8fafc',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    padding: '60px 20px',
    position: 'relative',
    overflow: 'hidden',
    gap: 32,
  },
  headerSection: {
    textAlign: 'center',
    zIndex: 2,
  },
  title: {
    fontSize: 36,
    fontWeight: 800,
    color: '#1a5a7a',
    marginBottom: 10,
    letterSpacing: '-1px',
  },
  subtitle: {
    fontSize: 16,
    color: '#5a9ab5',
    maxWidth: 500,
  },
  personalityCard: {
    background: 'rgba(255,255,255,0.9)',
    backdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 24,
    padding: '28px 32px',
    width: '100%',
    maxWidth: 680,
    boxShadow: '0 8px 32px rgba(0,150,220,0.08)',
    zIndex: 2,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  personalityHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 800,
    color: '#1a3a4a',
    margin: 0,
    fontFamily: 'Varela Round, sans-serif',
  },
  sectionSub: {
    fontSize: 13,
    color: '#5a9ab5',
    marginTop: 4,
    fontWeight: 500,
  },
  savedBadge: {
    background: 'linear-gradient(135deg, #00C896, #00A878)',
    color: 'white',
    fontSize: 12,
    fontWeight: 700,
    padding: '6px 14px',
    borderRadius: 999,
    whiteSpace: 'nowrap',
  },
  colorsRow: {
    display: 'flex',
    gap: 16,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 52,
    height: 52,
    borderRadius: '50%',
    border: '2px solid rgba(255,255,255,0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease',
  },
  colorEmoji: {
    fontSize: 22,
    lineHeight: 1,
  },
  currentPersonality: {
    borderRadius: 14,
    padding: '14px 18px',
    border: '1.5px solid',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  currentLabel: {
    fontSize: 15,
    fontWeight: 800,
    fontFamily: 'Varela Round, sans-serif',
  },
  currentCat: {
    fontSize: 13,
    color: '#4a6a7a',
    fontWeight: 500,
  },
  savingText: {
    fontSize: 12,
    color: '#8aaabb',
    fontStyle: 'italic',
  },
  profileContainer: {
    zIndex: 2,
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
  },
  appList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  appItem: {
    background: '#f8fafc',
    borderRadius: 12,
    padding: '14px 16px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
    transition: 'background 0.15s',
  },
  appTop: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  appCat: {
    fontSize: 11,
    fontWeight: 700,
    padding: '3px 10px',
    borderRadius: 999,
  },
  appDate: {
    fontSize: 11,
    color: '#9CA3AF',
    fontWeight: 500,
  },
  appTitle: {
    fontSize: 14,
    fontWeight: 800,
    color: '#1a3a4a',
    margin: 0,
    fontFamily: 'Varela Round, sans-serif',
  },
  appCompany: {
    fontSize: 12,
    color: '#5a9ab5',
    margin: 0,
    fontWeight: 500,
  },
  appContract: {
    fontSize: 11,
    color: '#6B7280',
    background: '#f0f0f0',
    padding: '2px 8px',
    borderRadius: 6,
    fontWeight: 600,
    alignSelf: 'flex-start',
    marginTop: 2,
  },
  blob1: {
    position: 'absolute',
    top: '-100px',
    right: '-100px',
    width: 400,
    height: 400,
    background: 'radial-gradient(circle, rgba(0,170,221,0.05) 0%, rgba(255,255,255,0) 70%)',
    borderRadius: '50%',
    zIndex: 1,
  },
  blob2: {
    position: 'absolute',
    bottom: '-150px',
    left: '-100px',
    width: 500,
    height: 500,
    background: 'radial-gradient(circle, rgba(0,200,150,0.05) 0%, rgba(255,255,255,0) 70%)',
    borderRadius: '50%',
    zIndex: 1,
  },
};

export default Profile;
