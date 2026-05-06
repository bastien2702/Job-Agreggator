import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const categories = [
  { label: 'Développement', count: '1,234 offres', icon: '💻', color: '#E8FBF5', accent: '#00C896' },
  { label: 'Design', count: '567 offres', icon: '🎨', color: '#EEF2FF', accent: '#6366F1' },
  { label: 'Marketing', count: '392 offres', icon: '📈', color: '#FFF7ED', accent: '#F97316' },
  { label: 'Santé', count: '443 offres', icon: '❤️', color: '#FFF1F2', accent: '#F43F5E' },
  { label: 'IT Support', count: '678 offres', icon: '🖥️', color: '#F0FDF4', accent: '#22C55E' },
  { label: 'Startup', count: '234 offres', icon: '🚀', color: '#FFFBEB', accent: '#EAB308' },
];

const mockOffers = [
  { id: 1, title: 'Développeur Full Stack Senior', company: 'TechVision', location: 'Paris', contract_type: 'CDI', description: 'Nous recherchons un développeur passionné pour rejoindre notre équipe.', tags: ['React', 'Node.js', 'TypeScript'], salary: '45-55k€/an' },
  { id: 2, title: 'Designer UI/UX', company: 'Creative Studio', location: 'Lyon', contract_type: 'CDI', description: "Créez des expériences utilisateur exceptionnelles pour nos clients.", tags: ['Figma', 'Adobe XD', 'Prototyping'], salary: '38-45k€/an' },
  { id: 3, title: 'Chef de Projet Digital', company: 'Digital Agency', location: 'Marseille', contract_type: 'CDI', description: 'Pilotez des projets web ambitieux de A à Z.', tags: ['Agile', 'Scrum', 'Management'], salary: '42-50k€/an' },
  { id: 4, title: 'Data Scientist', company: 'AI Solutions', location: 'Toulouse', contract_type: 'CDI', description: 'Analysez et exploitez des données complexes.', tags: ['Python', 'Machine Learning', 'SQL'], salary: '50-65k€/an' },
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
        .then(res => {
          if (res.data.offers?.length > 0) setOffers(res.data.offers);
        })
        .catch(() => {});
    }
  }, []);

  const handleSearch = () => {
    navigate(`/offres?search=${search}&location=${location}&type=${type}`);
  };

  return (
    <div style={styles.page}>
      <div style={styles.hero}>
        <h1 style={styles.heroTitle}>Trouvez l'emploi de vos rêves</h1>
        <p style={styles.heroSub}>Des milliers d'opportunités vous attendent</p>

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
          </div>
          <button style={styles.searchBtn} onClick={handleSearch}>Rechercher</button>
        </div>
      </div>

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

const styles = {
  page: { maxWidth: 1200, margin: '0 auto', padding: '0 24px 60px' },
  hero: { textAlign: 'center', padding: '60px 0 40px' },
  heroTitle: { fontSize: 42, fontWeight: 800, color: '#111827', marginBottom: 12 },
  heroSub: { fontSize: 17, color: '#9CA3AF', marginBottom: 36 },
  searchBar: { background: 'white', borderRadius: 16, padding: '8px 8px 8px 20px', display: 'flex', alignItems: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)', maxWidth: 780, margin: '0 auto', gap: 4 },
  searchField: { display: 'flex', alignItems: 'center', gap: 8, flex: 1, padding: '4px 0' },
  searchInput: { border: 'none', outline: 'none', fontSize: 14, color: '#374151', background: 'transparent', width: '100%' },
  divider: { width: 1, height: 24, background: '#E5E7EB', margin: '0 8px' },
  searchBtn: { background: '#00C896', color: 'white', border: 'none', borderRadius: 12, padding: '12px 24px', fontSize: 14, fontWeight: 700, cursor: 'pointer', whiteSpace: 'nowrap' },
  section: { marginTop: 52 },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  sectionTitle: { fontSize: 22, fontWeight: 700, color: '#111827', marginBottom: 20 },
  seeAll: { background: 'none', border: 'none', color: '#00C896', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
  categoriesGrid: { display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12 },
  categoryCard: { borderRadius: 14, padding: '16px', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 10 },
  categoryIcon: { width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  categoryLabel: { fontSize: 13, fontWeight: 700, color: '#111827' },
  categoryCount: { fontSize: 12, fontWeight: 500, marginTop: 2 },
  offersGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16 },
};

export default Home;