import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';
import MyButton from './MyButton';
import aero from '../images/aero.png'

const CATEGORY_DEFS = [
  { label: 'Développement', search: 'développeur', icon: '💻', grad: 'linear-gradient(135deg, rgba(100,220,255,0.28), rgba(50,180,255,0.18))' },
  { label: 'Design', search: 'design', icon: '🎨', grad: 'linear-gradient(135deg, rgba(200,150,255,0.28), rgba(150,100,255,0.18))' },
  { label: 'Marketing', search: 'marketing', icon: '📈', grad: 'linear-gradient(135deg, rgba(255,200,100,0.28), rgba(255,150,50,0.18))' },
  { label: 'Alternance', search: '', contract_type: 'Alternance', icon: '🎓', grad: 'linear-gradient(135deg, rgba(255,150,150,0.28), rgba(255,100,100,0.18))' },
  { label: 'IT Support', search: 'support', icon: '🖥️', grad: 'linear-gradient(135deg, rgba(100,255,180,0.28), rgba(50,220,150,0.18))' },
  { label: 'Stage', search: '', contract_type: 'Stage', icon: '🚀', grad: 'linear-gradient(135deg, rgba(255,230,100,0.28), rgba(255,200,50,0.18))' },
];

const countForCategory = (offers, cat) => {
  return offers.filter(o => {
    const text = `${o.title} ${o.description}`.toLowerCase();
    if (cat.contract_type) return o.contract_type === cat.contract_type;
    return text.includes(cat.search.toLowerCase());
  }).length;
};
 
const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('Tous types');
  const [offers, setOffers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get('/api/offres?limit=500')
      .then(res => {
        setOffers(res.data.offers || []);
        setTotal(res.data.pagination?.total || 0);
      })
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, []);

  const companies = new Set(offers.map(o => o.company).filter(Boolean)).size;
  const categories = CATEGORY_DEFS.map(cat => ({ ...cat, count: countForCategory(offers, cat) }));
 
  const handleSearch = () => {
    const p = new URLSearchParams();
    if (search) p.set('search', search);
    if (location) p.set('location', location);
    if (type !== 'Tous types') p.set('contract_type', type);
    navigate(`/offres?${p.toString()}`);
  };
 
  return (
    <div style={styles.page}>
      {/* ── Frutiger Aero background layers ── */}
      <div style={styles.aeroBg} />
      <div style={styles.aeroLayer1} />
      <div style={styles.aeroLayer2} />
      <div style={styles.aeroLayer3} />
      <div style={styles.aeroOrb1} />
      <div style={styles.aeroOrb2} />
      <div style={styles.aeroOrb3} />
      <div style={styles.aeroOrb4} />
      {/* Shine horizontal bar across the top */}
      <div style={styles.aeroShineBar} />
 
      {/* Hero */}
      <div style={styles.hero}>
        <div style={styles.heroBadge}>✨ Des milliers d'opportunités vous attendent</div>
 
        <h1 style={styles.heroTitle}>
          Trouvez l'emploi<br />
          <span style={styles.heroGradient}>de vos rêves</span>
        </h1>
 
        {/* Search bar */}
        <div style={styles.searchBar}>
          <div style={styles.searchField}>
            <span style={styles.searchIcon}>🔍</span>
            <input
              style={styles.searchInput}
              placeholder="Poste, mots-clés..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
            />
          </div>
          <div style={styles.divider} />
          <div style={styles.searchField}>
            <span style={styles.searchIcon}>📍</span>
            <input
              style={styles.searchInput}
              placeholder="Ville, région..."
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
          <div style={styles.divider} />
          <div style={styles.searchField}>
            <span style={styles.searchIcon}>💼</span>
            <select
              style={{ ...styles.searchInput, cursor: 'pointer' }}
              value={type}
              onChange={e => setType(e.target.value)}
            >
              <option>Tous types</option>
              <option>CDI</option>
              <option>CDD</option>
              <option>Stage</option>
              <option>Alternance</option>
              <option>Freelance</option>
            </select>
          </div>
          <button style={styles.searchBtn} onClick={handleSearch}>
            Rechercher
          </button>
        </div>
 
        {/* Stats */}
        <div style={styles.stats}>
          {[
            `${total > 0 ? total : '…'} offre${total > 1 ? 's' : ''}`,
            `${companies > 0 ? companies : '…'} entreprise${companies > 1 ? 's' : ''}`,
            '50k+ candidats',
          ].map((s, i) => (
            <div key={i} style={styles.stat}>
              <span style={styles.statText}>{s}</span>
            </div>
          ))}
        </div>
      </div>
 
      {/* Categories */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>🌟 Catégories populaires</h2>
        <div style={styles.categoriesGrid}>
          {categories.map((cat, i) => (
            <div
              key={i}
              style={{ ...styles.categoryCard, background: cat.grad }}
              onClick={() => {
                const p = new URLSearchParams();
                if (cat.search) p.set('search', cat.search);
                if (cat.contract_type) p.set('contract_type', cat.contract_type);
                navigate(`/offres?${p.toString()}`);
              }}
            >
              <div style={styles.catShine} />
              <span style={styles.catIcon}>{cat.icon}</span>
              <p style={styles.categoryLabel}>{cat.label}</p>
              <p style={styles.categoryCount}>{loading ? '…' : `${cat.count} offre${cat.count > 1 ? 's' : ''}`}</p>
            </div>
          ))}
        </div>
      </div>
 
      {/* Recent offers */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>💼 Offres récentes</h2>
          <button style={styles.seeAll} onClick={() => navigate('/offres')}>
            Voir tout →
          </button>
        </div>
        {loading ? (
          <p style={{ color: '#4a8aaa', textAlign: 'center', padding: '40px 0' }}>Chargement des offres...</p>
        ) : offers.length === 0 ? (
          <p style={{ color: '#4a8aaa', textAlign: 'center', padding: '40px 0' }}>Aucune offre disponible pour le moment.</p>
        ) : (
          <div style={styles.offersGrid}>
            {offers.slice(0, 4).map(offer => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}
      </div>
        <footer >
          
              <MyButton />
        
        </footer>


    </div>
  );
};
 
const styles = {
  page: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 24px 80px',
    position: 'relative',
    minHeight: '100vh',
  },
 
  /* ── Frutiger Aero layered background ── */
  // Dans Home.jsx, modifie l'objet styles
// Dans Home.jsx
aeroBg: {
  position: 'fixed',
  inset: 0,
  backgroundImage: `url(${aero})`, 
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  backgroundAttachment: 'fixed', // Empêche l'image de bouger à l'intérieur du div
  zIndex: -10,
  pointerEvents: 'none',
  transform: 'translateZ(0)',
},
  aeroLayer1: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse 120% 80% at 20% 10%, rgba(255,255,255,0.55) 0%, transparent 60%)',
    zIndex: -9,
    pointerEvents: 'none',
  },
  aeroLayer2: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse 100% 60% at 80% 90%, rgba(0,200,220,0.18) 0%, transparent 60%)',
    zIndex: -9,
    pointerEvents: 'none',
  },
  aeroLayer3: {
    position: 'fixed',
    inset: 0,
    background: 'radial-gradient(ellipse 80% 50% at 50% 50%, rgba(255,255,255,0.25) 0%, transparent 70%)',
    zIndex: -9,
    pointerEvents: 'none',
  },
  aeroOrb1: {
    position: 'fixed',
    top: '8%', left: '4%',
    width: 320, height: 320,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(120,235,255,0.45) 0%, rgba(60,200,240,0.15) 50%, transparent 75%)',
    filter: 'blur(28px)',
    zIndex: -8,
    pointerEvents: 'none',
  },
  aeroOrb2: {
    position: 'fixed',
    top: '40%', right: '5%',
    width: 280, height: 280,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(80,255,190,0.38) 0%, rgba(40,200,160,0.12) 50%, transparent 75%)',
    filter: 'blur(32px)',
    zIndex: -8,
    pointerEvents: 'none',
  },
  aeroOrb3: {
    position: 'fixed',
    bottom: '15%', left: '25%',
    width: 240, height: 240,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(180,240,255,0.35) 0%, rgba(100,200,255,0.1) 55%, transparent 75%)',
    filter: 'blur(24px)',
    zIndex: -8,
    pointerEvents: 'none',
  },
  aeroOrb4: {
    position: 'fixed',
    top: '65%', left: '60%',
    width: 200, height: 200,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(200,255,220,0.3) 0%, transparent 70%)',
    filter: 'blur(20px)',
    zIndex: -8,
    pointerEvents: 'none',
  },
  aeroShineBar: {
    position: 'fixed',
    top: 0, left: 0, right: 0,
    height: '38vh',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.18) 50%, transparent 100%)',
    zIndex: -7,
    pointerEvents: 'none',
  },
 
  /* ── Hero ── */
  hero: {
    textAlign: 'center',
    padding: '80px 0 60px',
    position: 'relative',
    zIndex: 1,
  },
  heroBadge: {
    display: 'inline-block',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.72), rgba(200,248,255,0.6))',
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.85)',
    borderRadius: 999,
    padding: '6px 20px',
    fontSize: 13,
    fontWeight: 700,
    color: '#2a7a9a',
    marginBottom: 24,
    boxShadow: '0 2px 14px rgba(0,150,220,0.12)',
  },
  heroTitle: {
    fontSize: 68,
    fontWeight: 900,
    color: '#0d3a52',
    lineHeight: 1.15,
    marginBottom: 40,
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 2px 6px rgba(255,255,255,0.9), 0 4px 20px rgba(0,150,200,0.12)',
    letterSpacing: '-1px',
  },
  heroGradient: {
    background: 'linear-gradient(135deg, #00AADD 0%, #00CC88 60%, #00E5B0 100%)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
    filter: 'drop-shadow(0 2px 8px rgba(0,170,200,0.3))',
  },
  searchBar: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.78), rgba(220,248,255,0.65))',
    backdropFilter: 'blur(24px)',
    WebkitBackdropFilter: 'blur(24px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 22,
    padding: '10px 10px 10px 24px',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 8px 36px rgba(0,150,220,0.12), inset 0 1px 0 rgba(255,255,255,0.85)',
    maxWidth: 820,
    margin: '0 auto 24px',
    gap: 4,
  },
  searchField: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  searchIcon: { fontSize: 16, flexShrink: 0, opacity: 0.7 },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: 14,
    color: '#1a4a6a',
    background: 'transparent',
    width: '100%',
    fontWeight: 600,
    fontFamily: 'Nunito, sans-serif',
  },
  divider: {
    width: 1,
    height: 28,
    background: 'linear-gradient(180deg, transparent, rgba(100,180,220,0.3), transparent)',
    margin: '0 8px',
    flexShrink: 0,
  },
  searchBtn: {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.42) 0%, rgba(100,215,255,0.42) 50%, rgba(0,175,225,0.55) 100%)',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.85)',
    borderBottom: '1px solid rgba(0,130,190,0.3)',
    borderRadius: 14,
    padding: '12px 28px',
    fontSize: 14,
    fontWeight: 800,
    color: '#1a5a7a',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 14px rgba(0,150,220,0.2), inset 0 1px 0 rgba(255,255,255,0.85)',
    fontFamily: 'Nunito, sans-serif',
    flexShrink: 0,
  },
  stats: {
    display: 'flex',
    justifyContent: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  stat: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.55), rgba(200,242,255,0.4))',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: 999,
    padding: '6px 18px',
    boxShadow: '0 2px 10px rgba(0,150,220,0.08)',
  },
  statText: {
    fontSize: 13,
    fontWeight: 700,
    color: '#2a6a8a',
  },
 
  /* ── Sections ── */
  section: {
    marginTop: 60,
    position: 'relative',
    zIndex: 1,
  },
  sectionHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 800,
    color: '#0d3a52',
    marginBottom: 20,
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 1px 4px rgba(255,255,255,0.9)',
  },
  seeAll: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.55), rgba(200,242,255,0.4))',
    backdropFilter: 'blur(10px)',
    WebkitBackdropFilter: 'blur(10px)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: 999,
    padding: '6px 16px',
    color: '#0099CC',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,150,220,0.08)',
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: 12,
  },
  categoryCard: {
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.75)',
    borderRadius: 18,
    padding: '18px 14px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 4px 18px rgba(0,150,220,0.08), inset 0 1px 0 rgba(255,255,255,0.75)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  catShine: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    height: '55%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.35) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none',
    borderRadius: '18px 18px 0 0',
  },
  catIcon: { fontSize: 24 },
  categoryLabel: {
    fontSize: 12, fontWeight: 800, color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
  },
  categoryCount: {
    fontSize: 11, fontWeight: 600, color: '#4a8aaa',
  },
  offersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 16,
  },

 

};
 
export default Home;
 