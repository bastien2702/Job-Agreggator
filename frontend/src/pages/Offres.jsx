import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const mockOffers = [
  { id: 1, title: 'Développeur Full Stack Senior', company: 'TechVision', location: 'Paris', contract_type: 'CDI', description: 'Nous recherchons un développeur passionné pour rejoindre notre équipe et travailler sur des projets innovants.', tags: ['React', 'Node.js', 'TypeScript'], salary: '45-55k€/an' },
  { id: 2, title: 'Designer UI/UX', company: 'Creative Studio', location: 'Lyon', contract_type: 'CDI', description: "Créez des expériences utilisateur exceptionnelles pour nos clients.", tags: ['Figma', 'Adobe XD', 'Prototyping'], salary: '38-45k€/an' },
  { id: 3, title: 'Chef de Projet Digital', company: 'Digital Agency', location: 'Marseille', contract_type: 'CDI', description: 'Pilotez des projets web ambitieux de A à Z.', tags: ['Agile', 'Scrum', 'Management'], salary: '42-50k€/an' },
  { id: 4, title: 'Data Scientist', company: 'AI Solutions', location: 'Toulouse', contract_type: 'CDI', description: 'Analysez et exploitez des données complexes.', tags: ['Python', 'Machine Learning', 'SQL'], salary: '50-65k€/an' },
  { id: 5, title: 'Développeur Mobile', company: 'AppMakers', location: 'Nantes', contract_type: 'Freelance', description: 'Développez des applications mobiles natives et cross-platform.', tags: ['React Native', 'Flutter', 'iOS'], salary: '450-600€/j' },
  { id: 6, title: 'DevOps Engineer', company: 'CloudTech', location: 'Bordeaux', contract_type: 'CDI', description: 'Automatisez et optimisez nos infrastructures cloud.', tags: ['Docker', 'Kubernetes', 'AWS'], salary: '48-58k€/an' },
  { id: 7, title: 'Développeur React Junior', company: 'StartupXYZ', location: 'Paris', contract_type: 'Stage', description: 'Stage de fin d\'études dans une startup dynamique.', tags: ['React', 'JavaScript', 'CSS'], salary: '1200€/mois' },
  { id: 8, title: 'Product Manager', company: 'Scale-up Tech', location: 'Paris', contract_type: 'CDI', description: 'Définissez et portez la vision produit de notre plateforme SaaS.', tags: ['Product', 'Agile', 'Analytics'], salary: '52-62k€/an' },
];

const Offres = () => {
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [offers, setOffers] = useState(mockOffers);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOffers();
  }, []);

  const fetchOffers = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('http://localhost:3000/offres', {
        headers: { Authorization: `Bearer ${token}` },
        params: { location, contract_type: type }
      });
      if (res.data.offers?.length > 0) setOffers(res.data.offers);
    } catch {
      // garde les mockOffers si pas connecté
    } finally {
      setLoading(false);
    }
  };

  const filtered = offers.filter(o => {
    const matchSearch = !search || o.title.toLowerCase().includes(search.toLowerCase()) || o.company.toLowerCase().includes(search.toLowerCase());
    const matchLocation = !location || o.location.toLowerCase().includes(location.toLowerCase());
    const matchType = !type || type === 'Tous types' || o.contract_type === type;
    return matchSearch && matchLocation && matchType;
  });

  return (
    <div style={styles.page}>
      {/* Filters sidebar */}
      <div style={styles.sidebar}>
        <h3 style={styles.sidebarTitle}>Filtres</h3>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Recherche</label>
          <input
            style={styles.filterInput}
            placeholder="Titre, entreprise..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Ville</label>
          <input
            style={styles.filterInput}
            placeholder="Paris, Lyon..."
            value={location}
            onChange={e => setLocation(e.target.value)}
          />
        </div>

        <div style={styles.filterGroup}>
          <label style={styles.filterLabel}>Type de contrat</label>
          {['Tous types', 'CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'].map(t => (
            <label key={t} style={styles.radioLabel}>
              <input
                type="radio"
                name="type"
                value={t}
                checked={type === t || (t === 'Tous types' && !type)}
                onChange={() => setType(t === 'Tous types' ? '' : t)}
                style={{ accentColor: '#00C896' }}
              />
              {t}
            </label>
          ))}
        </div>

        <button style={styles.applyBtn} onClick={fetchOffers}>
          Appliquer les filtres
        </button>
      </div>

      {/* Results */}
      <div style={styles.results}>
        <div style={styles.resultsHeader}>
          <h2 style={styles.resultsTitle}>
            {filtered.length} offres trouvées
          </h2>
        </div>

        {loading ? (
          <div style={styles.loading}>Chargement...</div>
        ) : (
          <div style={styles.grid}>
            {filtered.map(offer => (
              <OfferCard key={offer.id} offer={offer} />
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div style={styles.empty}>
            <p style={{ fontSize: 40 }}>🔍</p>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#374151' }}>Aucune offre trouvée</p>
            <p style={{ fontSize: 14, color: '#9CA3AF' }}>Essayez d'élargir vos critères</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  page: {
    maxWidth: 1200,
    margin: '0 auto',
    padding: '32px 24px',
    display: 'flex',
    gap: 28,
  },
  sidebar: {
    width: 240,
    flexShrink: 0,
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  sidebarTitle: {
    fontSize: 17,
    fontWeight: 700,
    color: '#111827',
  },
  filterGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: 600,
    color: '#374151',
    marginBottom: 4,
  },
  filterInput: {
    border: '1.5px solid #E5E7EB',
    borderRadius: 10,
    padding: '10px 14px',
    fontSize: 14,
    color: '#374151',
    outline: 'none',
    background: 'white',
    fontFamily: 'Satoshi, sans-serif',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 14,
    color: '#374151',
    cursor: 'pointer',
  },
  applyBtn: {
    background: '#00C896',
    color: 'white',
    border: 'none',
    borderRadius: 10,
    padding: '12px',
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    marginTop: 4,
  },
  results: {
    flex: 1,
  },
  resultsHeader: {
    marginBottom: 20,
  },
  resultsTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#111827',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 16,
  },
  loading: {
    textAlign: 'center',
    padding: 60,
    color: '#9CA3AF',
    fontSize: 15,
  },
  empty: {
    textAlign: 'center',
    padding: 60,
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
};

export default Offres;
