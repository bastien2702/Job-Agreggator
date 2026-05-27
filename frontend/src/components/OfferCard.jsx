import React from 'react';
import { useNavigate } from 'react-router-dom';

const CATEGORY_COLORS = {
  'Opérations Aéro':   '#00C896',  // vert
  'Data Science / IA': '#0099CC',  // bleu
  'UI/UX & Frontend':  '#F7C948',  // jaune
  'Web Engineering':   '#FF9800',  // orange
  'DevOps & Cloud':    '#FF4D4D',  // rouge
};

const OfferCard = ({ offer }) => {
  const navigate = useNavigate();
  const catColor = CATEGORY_COLORS[offer.ai_category] || '#00AADD';

  return (
    <div
      style={{ ...styles.card, borderTop: `3px solid ${catColor}` }}
      onClick={() => navigate(`/offres/${offer.id}`)}
    >
      <div style={styles.header}>
        <div style={{ ...styles.badge, background: `${catColor}18`, color: catColor }}>
          {offer.contract_type || 'N/A'}
        </div>
        <span style={styles.salary}>{offer.salary || ''}</span>
      </div>
      <h3 style={styles.title}>{offer.title}</h3>
      <p style={styles.company}>{offer.company} • {offer.location}</p>
      {offer.ai_category && (
        <div style={styles.footer}>
          <span style={{ ...styles.catTag, color: catColor }}>🏷️ {offer.ai_category}</span>
          {offer.relevance_score && (
            <span style={styles.score}>{offer.relevance_score}%</span>
          )}
        </div>
      )}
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
    transition: 'transform 0.2s, box-shadow 0.2s',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  badge: { padding: '4px 12px', borderRadius: '50px', fontSize: '11px', fontWeight: 800 },
  salary: { fontSize: '12px', color: '#6B7280', fontWeight: 600 },
  title: { fontSize: '16px', fontWeight: 800, color: '#1a3a4a', margin: 0 },
  company: { fontSize: '13px', color: '#5a9ab5', fontWeight: 500, margin: 0 },
  footer: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 },
  catTag: { fontSize: '11px', fontWeight: 700 },
  score: { fontSize: '11px', fontWeight: 700, color: '#718096', background: '#f0f7fa', padding: '2px 8px', borderRadius: 8 },
};

export default OfferCard;
