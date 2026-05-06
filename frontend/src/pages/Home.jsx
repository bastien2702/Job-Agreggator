import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const categories = [
  { label: 'Développement', count: '1,234 offres', icon: '💻', grad: 'linear-gradient(135deg, rgba(100,220,255,0.4), rgba(50,180,255,0.3))' },
  { label: 'Design', count: '567 offres', icon: '🎨', grad: 'linear-gradient(135deg, rgba(200,150,255,0.4), rgba(150,100,255,0.3))' },
  { label: 'Marketing', count: '392 offres', icon: '📈', grad: 'linear-gradient(135deg, rgba(255,200,100,0.4), rgba(255,150,50,0.3))' },
  { label: 'Santé', count: '443 offres', icon: '❤️', grad: 'linear-gradient(135deg, rgba(255,150,150,0.4), rgba(255,100,100,0.3))' },
  { label: 'IT Support', count: '678 offres', icon: '🖥️', grad: 'linear-gradient(135deg, rgba(100,255,180,0.4), rgba(50,220,150,0.3))' },
  { label: 'Startup', count: '234 offres', icon: '🚀', grad: 'linear-gradient(135deg, rgba(255,230,100,0.4), rgba(255,200,50,0.3))' },
];

const mockOffers = [
  { id: 1, title: 'Développeur Full Stack Senior', company: 'TechVision', location: 'Paris', contract_type: 'CDI', description: 'Nous recherchons un développeur passionné pour rejoindre notre équipe et travailler sur des projets innovants.', tags: ['React', 'Node.js', 'TypeScript'], salary: '45-55k€/an' },
  { id: 2, title: 'Designer UI/UX', company: 'Creative Studio', location: 'Lyon', contract_type: 'CDI', description: "Créez des expériences utilisateur exceptionnelles pour nos clients. Maîtrise de Figma et Adobe Suite requise.", tags: ['Figma', 'Adobe XD', 'Prototyping'], salary: '38-45k€/an' },
  { id: 3, title: 'Chef de Projet Digital', company: 'Digital Agency', location: 'Marseille', contract_type: 'CDI', description: 'Pilotez des projets web ambitieux de A à Z.', tags: ['Agile', 'Scrum', 'Management'], salary: '42-50k€/an' },
  { id: 4, title: 'Data Scientist', company: 'AI Solutions', location: 'Toulouse', contract_type: 'CDI', description: 'Analysez et exploitez des données complexes pour créer des modèles prédictifs innovants.', tags: ['Python', 'ML', 'SQL'], salary: '50-65k€/an' },
];

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('Tous types');
  const [offers, setOffers] = useState(mockOffers);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      axios.get('http://localhost:3000/offres', {
        headers: { Authorization: `Bearer ${token}` }
      })
        .then(res => { if (res.data.offers?.length > 0) setOffers(res.data.offers); })
        .catch(() => {});
    }
  }, []);

  const handleSearch = () => {
    navigate(`/offres?search=${search}&location=${location}&type=${type}`);
  };

  return (
    <div style={styles.page}>
      {/* Décorations flottantes */}
      <div style={styles.bubble1} />
      <div style={styles.bubble2} />
      <div style={styles.bubble3} />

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
          {['3,500+ offres', '1,200+ entreprises', '50k+ candidats'].map((s, i) => (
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
              onClick={() => navigate(`/offres?category=${cat.label}`)}
            >
              <div style={styles.catShine} />
              <span style={styles.catIcon}>{cat.icon}</span>
              <p style={styles.categoryLabel}>{cat.label}</p>
              <p style={styles.categoryCount}>{cat.count}</p>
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
        <div style={styles.offersGrid}>
          {offers.map(offer => (
            <OfferCard key={offer.id} offer={offer} />
          ))}
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '0 24px 80px',
    position: 'relative',
  },
  bubble1: {
    position: 'fixed',
    top: '20%',
    left: '5%',
    width: 200,
    height: 200,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(100,220,255,0.15), transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
    filter: 'blur(30px)',
  },
  bubble2: {
    position: 'fixed',
    top: '50%',
    right: '8%',
    width: 250,
    height: 250,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(100,255,180,0.12), transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
    filter: 'blur(40px)',
  },
  bubble3: {
    position: 'fixed',
    bottom: '10%',
    left: '30%',
    width: 180,
    height: 180,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(180,150,255,0.1), transparent 70%)',
    pointerEvents: 'none',
    zIndex: 0,
    filter: 'blur(25px)',
  },
  hero: {
    textAlign: 'center',
    padding: '70px 0 50px',
    position: 'relative',
    zIndex: 1,
  },
  heroBadge: {
    display: 'inline-block',
    background: 'linear-gradient(135deg, rgba(255,255,255,0.8), rgba(200,245,255,0.7))',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 999,
    padding: '6px 20px',
    fontSize: 13,
    fontWeight: 700,
    color: '#2a7a9a',
    marginBottom: 20,
    boxShadow: '0 2px 12px rgba(0,150,220,0.15)',
  },
  heroTitle: {
    fontSize: 52,
    fontWeight: 900,
    color: '#1a3a4a',
    lineHeight: 1.2,
    marginBottom: 36,
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 2px 4px rgba(255,255,255,0.8)',
  },
  heroGradient: {
    background: 'linear-gradient(135deg, #00AADD, #00CC88)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },
  searchBar: {
    background: 'linear-gradient(160deg, rgba(255,255,255,0.9), rgba(220,245,255,0.85))',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255,255,255,0.95)',
    borderRadius: 20,
    padding: '10px 10px 10px 24px',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 8px 32px rgba(0,150,220,0.15), inset 0 1px 0 rgba(255,255,255,0.9)',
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
  searchIcon: {
    fontSize: 16,
    flexShrink: 0,
  },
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
    background: 'linear-gradient(180deg, transparent, rgba(100,180,220,0.4), transparent)',
    margin: '0 8px',
    flexShrink: 0,
  },
  searchBtn: {
    background: 'linear-gradient(180deg, rgba(255,255,255,0.5) 0%, rgba(100,210,255,0.5) 50%, rgba(0,170,220,0.7) 100%)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderBottom: '1px solid rgba(0,130,190,0.4)',
    borderRadius: 14,
    padding: '12px 28px',
    fontSize: 14,
    fontWeight: 800,
    color: '#1a5a7a',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxShadow: '0 2px 12px rgba(0,150,220,0.25), inset 0 1px 0 rgba(255,255,255,0.9)',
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
    background: 'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(200,240,255,0.5))',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: 999,
    padding: '6px 18px',
    boxShadow: '0 2px 8px rgba(0,150,220,0.1)',
  },
  statText: {
    fontSize: 13,
    fontWeight: 700,
    color: '#2a6a8a',
  },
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
    fontSize: 22,
    fontWeight: 800,
    color: '#1a3a4a',
    marginBottom: 20,
    fontFamily: 'Varela Round, sans-serif',
    textShadow: '0 1px 3px rgba(255,255,255,0.8)',
  },
  seeAll: {
    background: 'linear-gradient(135deg, rgba(255,255,255,0.7), rgba(200,240,255,0.5))',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: 999,
    padding: '6px 16px',
    color: '#0099CC',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 2px 8px rgba(0,150,220,0.1)',
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: 12,
  },
  categoryCard: {
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid rgba(255,255,255,0.8)',
    borderRadius: 16,
    padding: '18px 14px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 4px 16px rgba(0,150,220,0.1), inset 0 1px 0 rgba(255,255,255,0.8)',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  catShine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    background: 'linear-gradient(180deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 100%)',
    pointerEvents: 'none',
    borderRadius: '16px 16px 0 0',
  },
  catIcon: {
    fontSize: 24,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: 800,
    color: '#1a3a4a',
    fontFamily: 'Varela Round, sans-serif',
  },
  categoryCount: {
    fontSize: 11,
    fontWeight: 600,
    color: '#4a8aaa',
  },
  offersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 16,
  },
};

export default Home;