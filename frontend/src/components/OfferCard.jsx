import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const OfferCard = ({ offer }) => {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);

  const contractColor = {
    'CDI': '#DCFCE7',
    'CDD': '#FEF3C7',
    'Stage': '#EDE9FE',
    'Freelance': '#FCE7F3',
    'Alternance': '#DBEAFE',
  };

  const contractText = {
    'CDI': '#166534',
    'CDD': '#92400E',
    'Stage': '#5B21B6',
    'Freelance': '#9D174D',
    'Alternance': '#1E40AF',
  };

  const type = offer.contract_type || 'CDI';

  return (
    <div style={styles.card} onClick={() => navigate(`/offres/${offer.id}`)}>
      <div style={styles.top}>
        <div style={styles.companyLogo}>
          {offer.company?.[0]?.toUpperCase() || 'C'}
        </div>
        <button
          style={{ ...styles.saveBtn, color: saved ? '#00C896' : '#9CA3AF' }}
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
        <span style={styles.metaItem}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
            <circle cx="12" cy="10" r="3"/>
          </svg>
          {offer.location || 'France'}
        </span>
        <span style={styles.dot}>·</span>
        <span style={{
          ...styles.badge,
          background: contractColor[type] || '#F3F4F6',
          color: contractText[type] || '#374151',
        }}>
          {type}
        </span>
      </div>

      <p style={styles.desc}>
        {offer.description?.slice(0, 100)}...
      </p>

      {offer.tags && (
        <div style={styles.tags}>
          {offer.tags.slice(0, 3).map((tag, i) => (
            <span key={i} style={styles.tag}>{tag}</span>
          ))}
        </div>
      )}

      <div style={styles.footer}>
        {offer.salary && <span style={styles.salary}>{offer.salary}</span>}
        <div style={styles.applyBtn}>Voir →</div>
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: 'white',
    borderRadius: 16,
    padding: '20px',
    boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  top: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  companyLogo: {
    width: 40,
    height: 40,
    borderRadius: 10,
    background: 'linear-gradient(135deg, #E8FBF5, #C6F6E9)',
    color: '#00C896',
    fontWeight: 700,
    fontSize: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtn: {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: 4,
    transition: 'color 0.2s',
  },
  title: {
    fontSize: 15,
    fontWeight: 700,
    color: '#111827',
    lineHeight: 1.3,
  },
  company: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: 500,
  },
  meta: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  metaItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    fontSize: 12,
    color: '#9CA3AF',
  },
  dot: {
    color: '#D1D5DB',
  },
  badge: {
    fontSize: 11,
    fontWeight: 600,
    padding: '3px 10px',
    borderRadius: 999,
  },
  desc: {
    fontSize: 13,
    color: '#6B7280',
    lineHeight: 1.5,
  },
  tags: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  tag: {
    background: '#F3F4F6',
    color: '#374151',
    fontSize: 11,
    fontWeight: 500,
    padding: '4px 10px',
    borderRadius: 6,
  },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 10,
    borderTop: '1px solid #F3F4F6',
  },
  salary: {
    fontSize: 13,
    fontWeight: 600,
    color: '#00C896',
  },
  applyBtn: {
    fontSize: 13,
    fontWeight: 600,
    color: '#00C896',
  },
};

export default OfferCard;
