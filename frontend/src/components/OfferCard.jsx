import React from 'react';
import { useNavigate } from 'react-router-dom';

const OfferCard = ({ offer }) => {
  const navigate = useNavigate();

  return (
    <div style={styles.card} onClick={() => navigate(`/offres/${offer.id}`)}>
      <div style={styles.header}>
        <div style={styles.badge}>{offer.contract_type}</div>
        <span style={styles.salary}>{offer.salary}</span>
      </div>
      <h3 style={styles.title}>{offer.title}</h3>
      <p style={styles.company}>{offer.company} • {offer.location}</p>
      <div style={styles.tags}>
        {offer.tags?.slice(0, 3).map((tag, i) => (
          <span key={i} style={styles.tag}>{tag}</span>
        ))}
      </div>
    </div>
  );
};

const styles = {
  card: {
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(10px)',
    border: '1px solid rgba(255, 255, 255, 0.8)',
    borderRadius: '20px',
    padding: '20px',
    cursor: 'pointer',
    transition: 'transform 0.2s',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)'
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { background: '#E8FBF5', color: '#00C896', padding: '4px 12px', borderRadius: '50px', fontSize: '11px', fontWeight: 800 },
  salary: { fontSize: '12px', color: '#6B7280', fontWeight: 600 },
  title: { fontSize: '17px', fontWeight: 800, color: '#1a3a4a' },
  company: { fontSize: '14px', color: '#5a9ab5', fontWeight: 500 },
  tags: { display: 'flex', gap: '8px', flexWrap: 'wrap' },
  tag: { background: 'white', padding: '4px 10px', borderRadius: '6px', fontSize: '11px', color: '#2d6a8a', border: '1px solid #eef2f5' }
};

export default OfferCard;