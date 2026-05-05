import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const mockOffer = {
  id: 1,
  title: 'Développeur Full Stack Senior',
  company: 'TechVision',
  location: 'Paris',
  contract_type: 'CDI',
  salary: '45-55k€/an',
  description: `Nous recherchons un développeur Full Stack Senior passionné pour rejoindre notre équipe et travailler sur des projets innovants.

Votre mission :
- Développer et maintenir nos applications React et Node.js
- Participer aux décisions d'architecture technique
- Mentorer les développeurs junior
- Collaborer avec l'équipe produit

Profil recherché :
- 3+ ans d'expérience en développement Full Stack
- Maîtrise de React, Node.js, TypeScript
- Expérience avec PostgreSQL
- Capacité à travailler en équipe Agile`,
  tags: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'],
  source: 'welovedevs',
  date: '2026-05-01',
};

const OfferDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [offer, setOffer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOffer();
  }, [id]);

  const fetchOffer = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`http://localhost:3000/offres/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOffer(res.data.offer);
    } catch {
      setOffer(mockOffer);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div style={styles.loading}>Chargement...</div>;
  if (!offer) return <div style={styles.loading}>Offre introuvable</div>;

  return (
    <div style={styles.page}>
      <button style={styles.back} onClick={() => navigate(-1)}>
        ← Retour aux offres
      </button>

      <div style={styles.layout}>
        {/* Main content */}
        <div style={styles.main}>
          <div style={styles.header}>
            <div style={styles.companyLogo}>
              {offer.company?.[0]?.toUpperCase()}
            </div>
            <div>
              <h1 style={styles.title}>{offer.title}</h1>
              <p style={styles.company}>{offer.company}</p>
            </div>
          </div>

          <div style={styles.meta}>
            <span style={styles.metaItem}>
              📍 {offer.location}
            </span>
            <span style={styles.metaItem}>
              📄 {offer.contract_type}
            </span>
            {offer.salary && (
              <span style={styles.metaItem}>
                💰 {offer.salary}
              </span>
            )}
            {offer.date && (
              <span style={styles.metaItem}>
                📅 {new Date(offer.date).toLocaleDateString('fr-FR')}
              </span>
            )}
          </div>

          {offer.tags && (
            <div style={styles.tags}>
              {offer.tags.map((tag, i) => (
                <span key={i} style={styles.tag}>{tag}</span>
              ))}
            </div>
          )}

          <div style={styles.divider} />

          <div style={styles.description}>
            <h2 style={styles.sectionTitle}>Description du poste</h2>
            <p style={styles.descText}>{offer.description}</p>
          </div>
        </div>

        {/* Sidebar */}
        <div style={styles.sidebar}>
          <div style={styles.applyCard}>
            <h3 style={styles.applyTitle}>Postuler</h3>
            <p style={styles.applySub}>Rejoignez {offer.company}</p>
            <button style={styles.applyBtn}>
              Postuler maintenant
            </button>
            <button style={styles.saveBtn}>
              ♡ Sauvegarder
            </button>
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
            <div style={styles.infoRow}>
              <span style={styles.infoLabel}>Source</span>
              <span style={styles.infoValue}>{offer.source}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '32px 24px',
  },
  loading: {
    textAlign: 'center',
    padding: 80,
    color: '#9CA3AF',
    fontSize: 16,
  },
  back: {
    background: 'none',
    border: 'none',
    color: '#6B7280',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
    marginBottom: 24,
    padding: 0,
  },
  layout: {
    display: 'flex',
    gap: 24,
    alignItems: 'flex-start',
  },
  main: {
    flex: 1,
    background: 'white',
    borderRadius: 20,
    padding: 32,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  header: {
    display: 'flex',
    gap: 16,
    alignItems: 'flex-start',
  },
  companyLogo: {
    width: 56,
    height: 56,
    borderRadius: 14,
    background: 'linear-gradient(135deg, #E8FBF5, #C6F6E9)',
    color: '#00C896',
    fontWeight: 700,
    fontSize: 22,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  title: {
    fontSize: 22,
    fontWeight: 800,
    color: '#111827',
    lineHeight: 1.3,
  },
  company: {
    fontSize: 15,
    color: '#6B7280',
    fontWeight: 500,
    marginTop: 4,
  },
  meta: {
    display: 'flex',
    gap: 16,
    flexWrap: 'wrap',
  },
  metaItem: {
    fontSize: 14,
    color: '#6B7280',
    background: '#F9FAFB',
    padding: '6px 12px',
    borderRadius: 8,
    fontWeight: 500,
  },
  tags: {
    display: 'flex',
    gap: 8,
    flexWrap: 'wrap',
  },
  tag: {
    background: '#F3F4F6',
    color: '#374151',
    fontSize: 13,
    fontWeight: 500,
    padding: '6px 14px',
    borderRadius: 8,
  },
  divider: {
    height: 1,
    background: '#F3F4F6',
  },
  description: {
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: '#111827',
  },
  descText: {
    fontSize: 15,
    color: '#374151',
    lineHeight: 1.8,
    whiteSpace: 'pre-line',
  },
  sidebar: {
    width: 280,
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  applyCard: {
    background: 'white',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  applyTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#111827',
  },
  applySub: {
    fontSize: 14,
    color: '#9CA3AF',
    marginTop: -4,
  },
  applyBtn: {
    background: 'linear-gradient(135deg, #00C896, #00A878)',
    color: 'white',
    border: 'none',
    borderRadius: 12,
    padding: '14px',
    fontSize: 15,
    fontWeight: 700,
    cursor: 'pointer',
  },
  saveBtn: {
    background: '#F9FAFB',
    color: '#374151',
    border: '1.5px solid #E5E7EB',
    borderRadius: 12,
    padding: '12px',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  infoCard: {
    background: 'white',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    display: 'flex',
    flexDirection: 'column',
    gap: 14,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 700,
    color: '#111827',
    marginBottom: 4,
  },
  infoRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 10,
    borderBottom: '1px solid #F3F4F6',
  },
  infoLabel: {
    fontSize: 13,
    color: '#9CA3AF',
    fontWeight: 500,
  },
  infoValue: {
    fontSize: 13,
    color: '#374151',
    fontWeight: 600,
  },
};

export default OfferDetail;
