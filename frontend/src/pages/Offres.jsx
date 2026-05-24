import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import OfferCard from '../components/OfferCard';
import axios from 'axios';

const CONTRACT_TYPES = ['Tous types', 'CDI', 'CDD', 'Stage', 'Alternance', 'Freelance'];

const CATEGORIES = [
  { name: 'Toutes',           color: '#1a5a7a', emoji: '🌐' },
  { name: 'Opérations Aéro', color: '#00AADD', emoji: '✈️' },
  { name: 'Data Science / IA',color: '#8A4FFF', emoji: '🤖' },
  { name: 'UI/UX & Frontend', color: '#00C896', emoji: '🎨' },
  { name: 'Web Engineering',  color: '#FFB800', emoji: '⚙️' },
  { name: 'DevOps & Cloud',   color: '#FF6B6B', emoji: '☁️' },
];

const Offres = () => {
  const { search: queryString } = useLocation();
  const navigate = useNavigate();

  const getParams = () => new URLSearchParams(queryString);

  const [searchVal, setSearchVal] = useState(getParams().get('search') || '');
  const [locationVal, setLocationVal] = useState(getParams().get('location') || '');
  const [contractType, setContractType] = useState(getParams().get('contract_type') || 'Tous types');
  const [activeCategory, setActiveCategory] = useState(getParams().get('category') || 'Toutes');
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const p = getParams();
    setSearchVal(p.get('search') || '');
    setLocationVal(p.get('location') || '');
    setContractType(p.get('contract_type') || 'Tous types');
    setActiveCategory(p.get('category') || 'Toutes');
  }, [queryString]);

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/offres${queryString}`)
      .then(res => {
        setOffers(res.data.offers || []);
        setTotal(res.data.pagination?.total || 0);
      })
      .catch(() => setOffers([]))
      .finally(() => setLoading(false));
  }, [queryString]);

  const handleFilter = (overrides = {}) => {
    const p = new URLSearchParams();
    const s = overrides.search !== undefined ? overrides.search : searchVal;
    const l = overrides.location !== undefined ? overrides.location : locationVal;
    const c = overrides.contract !== undefined ? overrides.contract : contractType;
    const cat = overrides.category !== undefined ? overrides.category : activeCategory;
    if (s) p.set('search', s);
    if (l) p.set('location', l);
    if (c !== 'Tous types') p.set('contract_type', c);
    if (cat && cat !== 'Toutes') p.set('category', cat);
    navigate(`/offres?${p.toString()}`);
  };

  const handleReset = () => {
    setSearchVal('');
    setLocationVal('');
    setContractType('Tous types');
    setActiveCategory('Toutes');
    navigate('/offres');
  };

  const handleCategoryClick = (catName) => {
    const next = catName === activeCategory ? 'Toutes' : catName;
    setActiveCategory(next);
    handleFilter({ category: next });
  };

  const activeSearch = getParams().get('search');
  const activeContract = getParams().get('contract_type');
  const activeCat = getParams().get('category');

  const pageTitle = activeSearch
    ? `Résultats pour "${activeSearch}"`
    : activeCat
    ? `Offres — ${activeCat}`
    : 'Toutes les offres';

  return (
    <div style={styles.page}>
      {/* Filtres couleurs par catégorie */}
      <div style={styles.colorFilters}>
        {CATEGORIES.map(cat => {
          const isActive = activeCategory === cat.name || (cat.name === 'Toutes' && (!activeCategory || activeCategory === 'Toutes'));
          return (
            <button
              key={cat.name}
              style={{
                ...styles.colorBtn,
                borderColor: cat.color,
                background: isActive ? cat.color : 'rgba(255,255,255,0.7)',
                color: isActive ? 'white' : cat.color,
                boxShadow: isActive ? `0 4px 14px ${cat.color}44` : 'none',
              }}
              onClick={() => handleCategoryClick(cat.name)}
            >
              <span>{cat.emoji}</span>
              <span>{cat.name}</span>
            </button>
          );
        })}
      </div>

      {/* Barre de filtre texte */}
      <div style={styles.filterBar}>
        <input
          style={styles.input}
          placeholder="🔍 Poste, mots-clés..."
          value={searchVal}
          onChange={e => setSearchVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleFilter()}
        />
        <input
          style={styles.input}
          placeholder="📍 Ville, région..."
          value={locationVal}
          onChange={e => setLocationVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleFilter()}
        />
        <select
          style={styles.select}
          value={contractType}
          onChange={e => setContractType(e.target.value)}
        >
          {CONTRACT_TYPES.map(t => <option key={t}>{t}</option>)}
        </select>
        <button style={styles.btnPrimary} onClick={() => handleFilter()}>Filtrer</button>
        {(activeSearch || activeContract || activeCat) && (
          <button style={styles.btnReset} onClick={handleReset}>✕ Tout réinitialiser</button>
        )}
      </div>

      {/* Titre + compteur */}
      <div style={styles.header}>
        <h1 style={styles.title}>{pageTitle}</h1>
        {!loading && <span style={styles.count}>{total} offre{total > 1 ? 's' : ''}</span>}
      </div>

      {/* Offres */}
      {loading ? (
        <p style={styles.msg}>Chargement des offres...</p>
      ) : offers.length === 0 ? (
        <p style={styles.msg}>Aucune offre trouvée. Essaie d'autres filtres.</p>
      ) : (
        <div style={styles.grid}>
          {offers.map(o => <OfferCard key={o.id} offer={o} />)}
        </div>
      )}
    </div>
  );
};

const styles = {
  page: { maxWidth: 1200, margin: '40px auto', padding: '0 24px 60px' },
  colorFilters: {
    display: 'flex',
    gap: 10,
    marginBottom: 18,
    flexWrap: 'wrap',
  },
  colorBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 6,
    border: '2px solid',
    borderRadius: 999,
    padding: '8px 16px',
    fontSize: 13,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.15s ease',
    fontFamily: 'Nunito, sans-serif',
    whiteSpace: 'nowrap',
  },
  filterBar: {
    display: 'flex',
    gap: 10,
    marginBottom: 24,
    background: 'rgba(255,255,255,0.75)',
    backdropFilter: 'blur(16px)',
    WebkitBackdropFilter: 'blur(16px)',
    border: '1px solid rgba(255,255,255,0.9)',
    borderRadius: 18,
    padding: '14px 18px',
    boxShadow: '0 4px 20px rgba(0,150,220,0.08)',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  input: { flex: 1, minWidth: 140, border: '1px solid rgba(180,220,240,0.5)', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#1a3a4a', background: 'rgba(255,255,255,0.7)', outline: 'none', fontFamily: 'Nunito, sans-serif', fontWeight: 600 },
  select: { border: '1px solid rgba(180,220,240,0.5)', borderRadius: 10, padding: '10px 14px', fontSize: 14, color: '#1a3a4a', background: 'rgba(255,255,255,0.7)', outline: 'none', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', fontWeight: 600 },
  btnPrimary: { background: 'linear-gradient(135deg, #00AADD, #00CC88)', border: 'none', borderRadius: 10, padding: '10px 24px', fontSize: 14, fontWeight: 800, color: 'white', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', whiteSpace: 'nowrap' },
  btnReset: { background: 'rgba(255,100,100,0.1)', border: '1px solid rgba(255,100,100,0.3)', borderRadius: 10, padding: '10px 16px', fontSize: 13, fontWeight: 700, color: '#cc4444', cursor: 'pointer', fontFamily: 'Nunito, sans-serif', whiteSpace: 'nowrap' },
  header: { display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: 900, color: '#1a3a4a', fontFamily: 'Varela Round, sans-serif' },
  count: { fontSize: 14, color: '#5a9ab5', fontWeight: 600 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 },
  msg: { color: '#4a8aaa', textAlign: 'center', padding: '60px 0', fontSize: 16 },
};

export default Offres;
