import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const OfferCard = ({ offer }) => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [hovered, setHovered] = useState(false);

  const contractColors = {
    'CDI': { bg: 'linear-gradient(135deg, #a8f5d8, #5de8b0)', text: '#0a5a3a' },
    'CDD': { bg: 'linear-gradient(135deg, #fde8a8, #f5c842)', text: '#7a5000' },
    'Stage': { bg: 'linear-gradient(135deg, #c8e8ff, #7ac8f5)', text: '#1a4a7a' },
    'Freelance': { bg: 'linear-gradient(135deg, #f5c8f0, #e87ad8)', text: '#6a0a5a' },
    'Alternance': { bg: 'linear-gradient(135deg, #d8c8ff, #a87af5)', text: '#3a0a7a' },
  };

  const type = offer.contract_type || 'CDI';
  const colors = contractColors[type] || { bg: 'linear-gradient(135deg, #e0f0ff, #b0d8f5)', text: '#1a4a7a' };

  return (
    <div
      style={{
        ...styles.card,
        transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
        boxShadow: hovered
          ? '0 16px 48px rgba(0,150,220,0.2), inset 0 1px 0 rgba(255,255,255,0.9)'
          : '0 4px 20px rgba(100,180,255,0.12), inset 0 1px 0 rgba(255,255,255,0.8)',
      }}
      onClick={() => navigate(`/offres/${offer.id}`)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Shine effect */}
      <div style={styles.cardShine} />

      <div style={styles.top}>
        <div style={styles.companyLogo}>
          <span style={styles.logoLetter}>{offer.company?.[0]?.toUpperCase() || 'C'}</span>
        </div>
        <button
          style={{ ...styles.saveBtn, color: saved ? '#00AADD' : '#88BBCC' }}
          onClick={(e) => { e.stopPropagation(); setSaved(!saved); }}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
        </button>
      </div>

      <h3 style={styles.title}>{offer.title}</h3>
      <p style={styles.company}>{offer.company}</p>

      <div style={styles.meta}>
        <span style={styles.metaItem}>📍 {offer.location || 'France'}</span>
        <span style={{ ...styles.badge, background: colors.bg, color: colors.text }}>
          {type}
        </span>
      </div>

      <p style={styles.desc}>
        {offer.description?.slice(0, 90)}...
      </p>

      {offer.tags && (
        <div style={styles.tags}>
          {offer.tags.slice(0, 3).map((tag, i) => (
            <span key={i} style={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      <div style={styles.footer}>
        {offer.salary && <span style={styles.salary}>💰 {offer.salary}</span>}
        <span style={styles.viewBtn}>Voir l'offre →</span>
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.85) 0%, rgba(220,245,255,0.75) 100%)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 20,
    padding: '20px',
    cursor: 'pointer',
    transition: 'transform 0.25s ease, box-shadow 0.25s ease',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
    position: 'relative',
    overflow: 'hidden',
  },
  cardShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '45%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none',
    borderRadius: '20px 20px 0 0',
  },
  top: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  companyLogo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    background: 'linear-gradient(135deg, rgba(255,255,255,0.9), rgba(180,235,255,0.8))',
    border: '1px solid rgba(255,255,255,0.9)',
    boxShadow: '0 2px 8px rgba(0,150,220,0.15), inset 0 1px 0 rgba(255,255,255,0.9)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoLetter: {
    fontSize: 18,
    fontWeight: 800,
    color: '#1a7aaa',
    fontFamily: 'Varela Round, sans-serif',
  },
  saveBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 4,
    transition: 'color 0.2s, transform 0.2s',
  },
  title: {
    fontSize: 15,
    fontWeight: 800,
    color: '#1a3a4a',
    lineHeight: 1.3,
    fontFamily: 'Varela Round, sans-serif',
  },
  company: {
    fontSize: 13,
    color: '#4a8aaa',
    fontWeight: 600,
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  metaItem: {
    fontSize: 12,
    color: '#5a9ab5',
    fontWeight: 600,
  },
  badge: {
    fontSize: 11,
    fontWeight: 800,
    padding: '3px 12px',
    borderRadius: 999,
    border: '1px solid rgba(255,255,255,0.7)',
    boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
  },
  desc: {
    fontSize: 12,
    color: '#5a8a9a',
    lineHeight: 1.6,
  },
  tags: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  tag: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(200,240,255,0.6))',
    border: '1px solid rgba(255,255,255,0.8)',
    color: '#2a6a8a',
    fontSize: 11,
    fontWeight: 700,
    padding: '3px 10px',
    borderRadius: 8,
    boxShadow: '0 1px 4px rgba(0,150,220,0.1)',
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 10,
    borderTop: '1px solid rgba(180,220,255,0.3)',
  },
  salary: {
    fontSize: 12,
    fontWeight: 800,
    color: '#1a8aaa',
  },
  viewBtn: {
    fontSize: 12,
    fontWeight: 800,
    color: '#0099CC',
  },
};

export default OfferCard;