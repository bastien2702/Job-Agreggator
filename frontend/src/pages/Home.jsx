import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';
// import './Home.css' 

const categories = [
  { label: 'Développement', count: '1,234 offres', icon: '💻', color: '#E8FBF5', accent: '#00C896' },
  { label: 'Design', count: '567 offres', icon: '🎨', color: '#EEF2FF', accent: '#6366F1' },
  { label: 'Marketing', count: '392 offres', icon: '📈', color: '#FFF7ED', accent: '#F97316' },
  { label: 'Santé', count: '443 offres', icon: '❤️', color: '#FFF1F2', accent: '#F43F5E' },
  { label: 'IT Support', count: '678 offres', icon: '🖥️', color: '#F0FDF4', accent: '#22C55E' },
  { label: 'Startup', count: '234 offres', icon: '🚀', color: '#FFFBEB', accent: '#EAB308' },
];

const mockOffers = [
  { id: 1, title: 'Développeur Full Stack Senior', company: 'TechVision', location: 'Paris', contract_type: 'CDI', description: 'Nous recherchons un développeur passionné pour rejoindre notre équipe et travailler sur des projets innovants utilisant React, Node.js et PostgreSQL.', tags: ['React', 'Node.js', 'TypeScript', 'PostgreSQL'], salary: '45-55k€/an' },
  { id: 2, title: 'Designer UI/UX', company: 'Creative Studio', location: 'Lyon', contract_type: 'CDI', description: "Créez des expériences utilisateur exceptionnelles pour nos clients. Maîtrise de Figma et Adobe Suite requise.", tags: ['Figma', 'Adobe XD', 'Prototyping', 'User Research'], salary: '38-45k€/an' },
  { id: 3, title: 'Chef de Projet Digital', company: 'Digital Agency', location: 'Marseille', contract_type: 'CDI', description: 'Pilotez des projets web ambitieux de A à Z. Excellentes compétences en communication et gestion d\'équipe.', tags: ['Agile', 'Scrum', 'Management', 'Digital'], salary: '42-50k€/an' },
  { id: 4, title: 'Data Scientist', company: 'AI Solutions', location: 'Toulouse', contract_type: 'CDI', description: 'Analysez et exploitez des données complexes pour créer des modèles prédictifs innovants.', tags: ['Python', 'Machine Learning', 'SQL', 'TensorFlow'], salary: '50-65k€/an' },
  { id: 5, title: 'Développeur Mobile', company: 'AppMakers', location: 'Nantes', contract_type: 'Freelance', description: 'Développez des applications mobiles natives et cross-platform pour iOS et Android.', tags: ['React Native', 'Flutter', 'iOS', 'Android'], salary: '450-600€/j' },
  { id: 6, title: 'DevOps Engineer', company: 'CloudTech', location: 'Bordeaux', contract_type: 'CDI', description: 'Automatisez et optimisez nos infrastructures cloud. Expérience avec AWS/Azure requise.', tags: ['Docker', 'Kubernetes', 'AWS', 'CI/CD'], salary: '48-58k€/an' },
];

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('Tous types');
  const [offers, setOffers] = useState(mockOffers);

  const handleSearch = () => {
    navigate(`/offres?search=${search}&location=${location}&type=${type}`);
  };

  return (
    <div style={styles.page}>
      {/* Hero */}
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Trouvez l'emploi de vos rêves</h1>
        <p style={styles.heroSub}>Des milliers d'opportunités vous attendent</p>

        {/* Search bar */}
        <div style={styles.searchBar}>
          <div style={styles.searchField}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00C896" strokeWidth="2.5">
              <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
            </svg>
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
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00C896" strokeWidth="2.5">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>
            </svg>
            <input
              style={styles.searchInput}
              placeholder="Ville, région..."
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          <div style={styles.divider} />

          <div style={styles.searchField}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#00C896" strokeWidth="2.5">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
            </svg>
            <select
              style={{ ...styles.searchInput, background: 'none', cursor: 'pointer' }}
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
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2">
              <path d="M6 9l6 6 6-6"/>
            </svg>
          </div>

          <button style={styles.searchBtn} onClick={handleSearch}>
            Rechercher
          </button>
        </div>
      </div>

      {/* Categories */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Catégories populaires</h2>
        <div style={styles.categoriesGrid}>
          {categories.map((cat, i) => (
            <div
              key={i}
              style={{ ...styles.categoryCard, background: cat.color }}
              onClick={() => navigate(`/offres?category=${cat.label}`)}
            >
              <div style={{ ...styles.categoryIcon, background: cat.accent + '22' }}>
                <span style={{ fontSize: 20 }}>{cat.icon}</span>
              </div>
              <div>
                <p style={styles.categoryLabel}>{cat.label}</p>
                <p style={{ ...styles.categoryCount, color: cat.accent }}>{cat.count}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent offers */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Offres récentes</h2>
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
    padding: '0 24px 60px',
    // Fond global avec dégradé subtil "ciel printanier" typique Frutiger Aero
    background: 'radial-gradient(circle at top, #e0fdf5 0%, #f8fffd 100%)',
    minHeight: '100vh',
  },
  hero: {
    textAlign: 'center',
    padding: '80px 0 60px',
  },
  heroTitle: {
    fontSize: 52,
    fontWeight: 900,
    color: '#00855d', // Vert profond pour le texte
    marginBottom: 16,
    letterSpacing: '-1px',
    textShadow: '0 2px 4px rgba(0,0,0,0.1)',
  },
  heroSub: {
    fontSize: 18,
    color: '#4B5563',
    marginBottom: 40,
  },
  // Effet Glassy principal
  searchBar: {
    background: 'rgba(255, 255, 255, 0.6)',
    backdropFilter: 'blur(15px)',
    WebkitBackdropFilter: 'blur(15px)',
    borderRadius: 50, // Arrondi "Aero" très prononcé
    padding: '12px 12px 12px 28px',
    display: 'flex',
    alignItems: 'center',
    boxShadow: '0 8px 32px 0 rgba(0, 208, 132, 0.15), inset 0 0 0 1px rgba(255, 255, 255, 0.5)',
    maxWidth: 800,
    margin: '0 auto',
    gap: 8,
  },
  searchField: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  searchInput: {
    border: 'none',
    outline: 'none',
    fontSize: 15,
    color: '#064e3b',
    background: 'transparent',
    width: '100%',
    fontWeight: 500,
  },
  divider: {
    width: 1,
    height: 30,
    background: 'rgba(0, 208, 132, 0.2)',
    margin: '0 12px',
  },
  searchBtn: {
    background: 'linear-gradient(135deg, #00d084 0%, #00a86b 100%)',
    color: 'white',
    border: 'none',
    borderRadius: 50,
    padding: '14px 32px',
    fontSize: 15,
    fontWeight: 800,
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0, 208, 132, 0.4)',
    transition: 'transform 0.2s',
  },
  section: {
    marginTop: 60,
  },
  sectionTitle: {
    fontSize: 26,
    fontWeight: 800,
    color: '#111827',
    marginBottom: 24,
  },
  categoriesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(6, 1fr)',
    gap: 16,
  },
  // Cartes vitrées
  categoryCard: {
    background: 'rgba(255, 255, 255, 0.5)',
    backdropFilter: 'blur(8px)',
    borderRadius: 24,
    padding: '20px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    border: '1px solid rgba(255, 255, 255, 0.8)',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: 'inset 0 2px 4px rgba(255,255,255,0.8)',
  },
  categoryLabel: {
    fontSize: 14,
    fontWeight: 800,
    color: '#064e3b',
  },
  categoryCount: {
    fontSize: 12,
    fontWeight: 600,
    marginTop: 2,
  },
  offersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 20,
  },
};

export default Home;
