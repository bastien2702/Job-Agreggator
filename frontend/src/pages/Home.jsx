import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { fetchOffers } from '../api'; // Votre service API
import OfferCard from '../components/OfferCard';

const categories = [
  { label: 'Développement', count: '1,234 offres', icon: '💻', color: '#E8FBF5', accent: '#00C896' },
  { label: 'Design', count: '567 offres', icon: '🎨', color: '#EEF2FF', accent: '#6366F1' },
  { label: 'Marketing', count: '392 offres', icon: '📈', color: '#FFF7ED', accent: '#F97316' },
  { label: 'Santé', count: '443 offres', icon: '❤️', color: '#FFF1F2', accent: '#F43F5E' },
  { label: 'IT Support', count: '678 offres', icon: '🖥️', color: '#F0FDF4', accent: '#22C55E' },
  { label: 'Startup', count: '234 offres', icon: '🚀', color: '#FFFBEB', accent: '#EAB308' },
];

const Home = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('Tous types');
  
  // État pour stocker les offres provenant du backend
  const [offers, setOffers] = useState([]);

  // Chargement des offres au démarrage
  useEffect(() => {
    fetchOffers()
      .then(res => setOffers(res.data))
      .catch(err => console.error("Erreur liaison backend :", err));
  }, []);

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
          </div>
          <button style={styles.searchBtn} onClick={handleSearch}>Rechercher</button>
        </div>
      </div>

      {/* Categories */}
      <div style={styles.section}>
        <h2 style={styles.sectionTitle}>Catégories populaires</h2>
        <div style={styles.categoriesGrid}>
          {categories.map((cat, i) => (
            <div key={i} style={{ ...styles.categoryCard, background: cat.color }} onClick={() => navigate(`/offres?category=${cat.label}`)}>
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

      {/* Recent offers (Dynamiques depuis le backend) */}
      <div style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Offres récentes</h2>
          <button style={styles.seeAll} onClick={() => navigate('/offres')}>Voir tout →</button>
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

// ... (Gardez votre objet "styles" tel quel)
export default Home;