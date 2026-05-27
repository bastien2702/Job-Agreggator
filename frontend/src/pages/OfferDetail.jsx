import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import axios from 'axios';

const CATEGORY_COLORS = {
  'Opérations Aéro':  '#00AADD',
  'Data Science / IA': '#8A4FFF',
  'UI/UX & Frontend':  '#00C896',
  'Web Engineering':   '#FFB800',
  'DevOps & Cloud':    '#FF6B6B',
};

const OfferDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getToken, isSignedIn } = useAuth();
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasApplied, setHasApplied] = useState(false);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchOffer();
  }, [id]);

  useEffect(() => {
    if (isSignedIn && offer) checkApplied();
  }, [isSignedIn, offer]);

  const fetchOffer = async () => {
    try {
      const res = await axios.get(`/api/offres/${id}`);
      setOffer(res.data.offer);
    } catch {
      setOffer(null);
    } finally {
      setLoading(false);
    }
  };

  const checkApplied = async () => {
    try {
      const token = await getToken();
      const res = await axios.get(`/api/applications/check/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHasApplied(res.data.applied);
    } catch {}
  };

  const handleApply = async () => {
    if (!isSignedIn) {
      navigate('/login');
      return;
    }
    setApplying(true);
    try {
      const token = await getToken();
      await axios.post(
        '/api/applications',
        { offer_id: offer.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setHasApplied(true);
    } catch (err) {
      if (err.response?.status === 409) setHasApplied(true);
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div style={styles.loading}>Chargement...</div>;
  if (!offer) return <div style={styles.loading}>Offre introuvable</div>;

  const catColor = CATEGORY_COLORS[offer.ai_category] || '#00AADD';

  return (
    <div style={styles.page}>
      <button style={styles.back} onClick={() => navigate(-1)}>
        ← Retour aux offres
      </button>

      <div style={styles.layout}>
        <div style={styles.main}>
          <div style={styles.header}>
            <div style={{ ...styles.companyLogo, background: `${catColor}20`, color: catColor }}>
              {offer.company?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 style={styles.title}>{offer.title}</h1>
              <p style={styles.company}>{offer.company}</p>
            </div>
          </div>

          <div style={styles.meta}>
            <span style={styles.metaItem}>📍 {offer.location}</span>
            <span style={styles.metaItem}>📄 {offer.contract_type}</span>
            {offer.salary && <span style={styles.metaItem}>💰 {offer.salary}</span>}
            {offer.created_at && (
              <span style={styles.metaItem}>
                📅 {new Date(offer.created_at).toLocaleDateString('fr-FR')}
              </span>
            )}
            {offer.ai_category && (
              <span style={{ ...styles.metaItem, color: catColor, borderColor: `${catColor}40`, background: `${catColor}10` }}>
                🏷️ {offer.ai_category}
              </span>
            )}
          </div>

          <div style={styles.divider} />

          <div style={styles.description}>
            <h2 style={styles.sectionTitle}>Description du poste</h2>
            {offer.ai_summary && (
              <div style={{ ...styles.summaryBox, borderLeft: `3px solid ${catColor}` }}>
                <p style={styles.summaryLabel}>Résumé IA</p>
                <p style={styles.summaryText}>{offer.ai_summary}</p>
              </div>
            )}
            <p style={styles.descText}>{offer.description}</p>
          </div>
        </div>

        <div style={styles.sidebar}>
          <div style={styles.applyCard}>
            <h3 style={styles.applyTitle}>Postuler</h3>
            <p style={styles.applySub}>Rejoignez {offer.company}</p>

            {hasApplied ? (
              <div style={styles.appliedBadge}>
                ✓ Candidature envoyée
              </div>
            ) : (
              <button
                style={{ ...styles.applyBtn, opacity: applying ? 0.7 : 1, background: `linear-gradient(135deg, ${catColor}, ${catColor}cc)` }}
                onClick={handleApply}
                disabled={applying}
              >
                {applying ? 'Envoi...' : 'Postuler maintenant'}
              </button>
            )}

            {!isSignedIn && (
              <p style={styles.loginHint}>Connectez-vous pour postuler</p>
            )}
          </div>

          <div style={styles.infoCard}>
            <h3 style={styles.infoTitle}>Informations</h3>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Entreprise</span>
              <span style={styles.infoValue}>{offer.company}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Localisation</span>
              <span style={styles.infoValue}>{offer.location}</span>
            </div>
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Contrat</span>
              <span style={styles.infoValue}>{offer.contract_type}</span>
            </div>
            {offer.salary && (
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Salaire</span>
                <span style={{ ...styles.infoValue, color: '#00C896', fontWeight: 700 }}>{offer.salary}</span>
              </div>
            )}
            {offer.relevance_score && (
              <div style={styles.infoRow}>
                <span style={styles.infoLabel}>Score</span>
                <span style={styles.infoValue}>{offer.relevance_score}%</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '32px 24px' },
  loading: { textAlign: 'center', padding: 80, color: '#9CA3AF', fontSize: 16 },
  back: {
    background: 'none', border: 'none', color: '#6B7280', fontSize: 14,
    fontWeight: 600, cursor: 'pointer', marginBottom: 24, padding: 0,
  },
  layout: { display: 'flex', gap: 24, alignItems: 'flex-start' },
  main: {
    flex: 1, background: 'white', borderRadius: 20, padding: 32,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 20,
  },
  header: { display: 'flex', gap: 16, alignItems: 'flex-start' },
  companyLogo: {
    width: 56, height: 56, borderRadius: 14, fontWeight: 700, fontSize: 22,
    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
  },
  title: { fontSize: 22, fontWeight: 800, color: '#111827', lineHeight: 1.3 },
  company: { fontSize: 15, color: '#6B7280', fontWeight: 500, marginTop: 4 },
  meta: { display: 'flex', gap: 10, flexWrap: 'wrap' },
  metaItem: {
    fontSize: 13, color: '#6B7280', background: '#F9FAFB', padding: '6px 12px',
    borderRadius: 8, fontWeight: 500, border: '1px solid #F3F4F6',
  },
  divider: { height: 1, background: '#F3F4F6' },
  description: { display: 'flex', flexDirection: 'column', gap: 14 },
  sectionTitle: { fontSize: 17, fontWeight: 700, color: '#111827' },
  summaryBox: {
    background: '#f8fafc', borderRadius: 10, padding: '14px 16px',
    display: 'flex', flexDirection: 'column', gap: 6,
  },
  summaryLabel: { fontSize: 11, fontWeight: 800, color: '#8aaabb', textTransform: 'uppercase', letterSpacing: 1, margin: 0 },
  summaryText: { fontSize: 14, color: '#374151', lineHeight: 1.7, margin: 0 },
  descText: { fontSize: 15, color: '#374151', lineHeight: 1.8, whiteSpace: 'pre-line' },
  sidebar: { width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16 },
  applyCard: {
    background: 'white', borderRadius: 16, padding: 24,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 12,
  },
  applyTitle: { fontSize: 18, fontWeight: 700, color: '#111827' },
  applySub: { fontSize: 14, color: '#9CA3AF', marginTop: -4 },
  applyBtn: {
    color: 'white', border: 'none', borderRadius: 12, padding: '14px',
    fontSize: 15, fontWeight: 700, cursor: 'pointer', transition: 'opacity 0.15s',
  },
  appliedBadge: {
    background: 'linear-gradient(135deg, #00C896, #00A878)', color: 'white',
    borderRadius: 12, padding: '14px', fontSize: 15, fontWeight: 700,
    textAlign: 'center',
  },
  loginHint: { fontSize: 12, color: '#9CA3AF', textAlign: 'center', margin: 0 },
  infoCard: {
    background: 'white', borderRadius: 16, padding: 24,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', gap: 14,
  },
  infoTitle: { fontSize: 16, fontWeight: 700, color: '#111827', marginBottom: 4 },
  infoRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    paddingBottom: 10, borderBottom: '1px solid #F3F4F6',
  },
  infoLabel: { fontSize: 13, color: '#9CA3AF', fontWeight: 500 },
  infoValue: { fontSize: 13, color: '#374151', fontWeight: 600 },
};

export default OfferDetail;
